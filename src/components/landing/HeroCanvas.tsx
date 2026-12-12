"use client";

import { useEffect, useRef } from "react";

/*
 * Animated 3D "silk" behind the hero, drawn by a fragment shader (no library).
 * Warped sine waves form a height map; normals from its slope give it lighting
 * and a specular sheen, so it reads as a glossy folding surface. Colours run
 * navy, blue, teal and fade into the page at the edges.
 * Renders at half resolution and ~30fps, pauses off-screen or in a hidden tab,
 * and draws one still frame under prefers-reduced-motion.
 */
const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

// Warped sine ridges: large folds that catch light like fabric. The whole field
// also drifts diagonally, so the motion is visible at a glance.
float height(vec2 p) {
  float t = uTime * 0.35;
  vec2 q = p + vec2(t * 0.18, -t * 0.1);
  q += 0.75 * vec2(sin(q.y * 1.3 + t), cos(q.x * 1.1 - t * 0.8));
  q += 0.4 * vec2(sin(q.y * 2.1 - t * 0.7), cos(q.x * 1.7 + t * 0.6));
  float w = 0.5 + 0.5 * sin(q.x * 2.0 + q.y * 1.3);
  return w * w * (3.0 - 2.0 * w); // smoothstep curve: broad crests, tighter creases
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * 2.2;

  float h = height(p);
  float e = 0.004;
  float dx = (height(p + vec2(e, 0.0)) - height(p - vec2(e, 0.0))) / (2.0 * e);
  float dy = (height(p + vec2(0.0, e)) - height(p - vec2(0.0, e))) / (2.0 * e);
  vec3 n = normalize(vec3(-dx * 0.85, -dy * 0.85, 1.0));

  vec3 l = normalize(vec3(-0.45, 0.6, 0.65));
  float diff = clamp(dot(n, l), 0.0, 1.0);
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 48.0);
  float rim = pow(1.0 - n.z, 2.0); // edge light along the steep sides of each fold

  vec3 deep = vec3(0.035, 0.06, 0.2);   // near #091033
  vec3 blue = vec3(0.0, 0.22, 0.55);    // #00388D
  vec3 teal = vec3(0.17, 0.71, 0.69);   // #2CB5B0
  vec3 col = mix(deep, blue, smoothstep(0.1, 0.5, h));
  col = mix(col, teal, smoothstep(0.55, 0.95, h));
  col *= 0.18 + 0.95 * diff;            // deep shadows in the creases
  col += spec * 0.8 * vec3(0.65, 1.0, 0.95);
  col += rim * 0.35 * teal;

  // Fade into the page background (#0D0D0D) towards the edges and the bottom.
  vec3 bg = vec3(0.051);
  float v = smoothstep(1.25, 0.25, length((uv - vec2(0.5, 0.62)) * vec2(1.0, 1.3)));
  col = mix(bg, col, v * smoothstep(0.0, 0.4, uv.y));
  gl_FragColor = vec4(col, 1.0);
}`;

const SCALE = 0.5; // render at half resolution; the surface is soft, so upscaling is invisible
const FRAME_MS = 33;

export function HeroCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false });
    if (!canvas || !gl) return; // the CSS gradient behind the canvas stays as the fallback

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    // One oversized triangle covers the whole viewport.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const draw = (now: number) => {
      gl.uniform1f(uTime, 12 + (now - start) / 1000); // start mid-flow, not from a flat field
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.opacity = "1";
    };

    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      draw(performance.now());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = 0;
    let onScreen = true;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(now);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (!reduce && onScreen && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`opacity-0 transition-opacity duration-1000 ${className}`} />;
}
