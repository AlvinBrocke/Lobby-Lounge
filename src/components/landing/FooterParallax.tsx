"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Footer parallax: as the footer scrolls into view its content starts 25% higher and
// settles into place, while a dimming layer fades out. Scrubbed to the scroll, so it
// reverses on the way back up. Skipped entirely under reduced motion.
export function FooterParallax() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const wrap = document.querySelector<HTMLElement>("[data-ll-footer]");
    const inner = wrap?.querySelector<HTMLElement>("[data-ll-footer-inner]");
    const dim = wrap?.querySelector<HTMLElement>("[data-ll-footer-dim]");
    if (!wrap || !inner || !dim) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        // clamp(): on short pages the footer is already partly visible at load, and
        // "top top" is never reached; clamp keeps start/end inside the scroll range.
        scrollTrigger: { trigger: wrap, start: "clamp(top bottom)", end: "clamp(top top)", scrub: true },
      });
      tl.from(inner, { yPercent: -25, ease: "none" }).from(dim, { opacity: 0.6, ease: "none" }, "<");
    });
    return () => mm.revert();
  }, []);

  return null;
}
