"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
 * All scroll motion for the landing page, driven by data attributes so the
 * sections themselves stay Server Components:
 *   data-ll-reveal    fades/rises in once, batched per scroll frame
 *   data-ll-parallax  drifts up while its section scrolls out (the hero image)
 *   data-ll-scrub     its .ll-word children light up word by word with scroll
 *   data-ll-step      dims until it reaches the middle of the viewport
 * Nothing is hidden unless the visitor allows motion, and matchMedia reverts
 * every tween and ScrollTrigger on unmount.
 */
export function LandingMotion() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set("[data-ll-reveal]", { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch("[data-ll-reveal]", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, overwrite: true }),
      });

      gsap.utils.toArray<HTMLElement>("[data-ll-parallax]").forEach((el) => {
        gsap.to(el, {
          yPercent: -10,
          scale: 0.96,
          ease: "none",
          scrollTrigger: { trigger: el.closest("section") ?? el, start: "top top", end: "bottom top", scrub: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-ll-scrub]").forEach((el) => {
        gsap.fromTo(
          el.querySelectorAll(".ll-word"),
          { opacity: 0.16 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 45%", scrub: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-ll-step]").forEach((el) => {
        gsap.set(el, { opacity: 0.35 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 62%",
          end: "bottom 38%",
          onToggle: ({ isActive }) => gsap.to(el, { opacity: isActive ? 1 : 0.35, duration: 0.4, overwrite: true }),
        });
      });
    });

    // Trigger positions are measured before the web font swaps in; re-measure once it has.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => mm.revert();
  }, []);

  return null;
}
