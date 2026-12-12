"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, SplitText);

/*
 * All scroll motion for the landing page, driven by data attributes so the
 * sections themselves stay Server Components:
 *   Lenis             eased, inertial page scrolling; in-page links glide to their section
 *   .ll-h2            section headings rise line by line out of a mask
 *   data-ll-reveal    fades/rises in once, batched per scroll frame
 *   data-ll-parallax  drifts up while its section scrolls out (the hero image)
 *   data-ll-scrub     its .ll-word children light up word by word with scroll
 *   data-ll-count     a number like "56%" counts up from zero when it appears
 * Nothing is hidden or smoothed unless the visitor allows motion, and matchMedia
 * reverts every tween, split and ScrollTrigger on unmount.
 */
export function LandingMotion() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Lenis smooths native scrolling (no wrapper, so position: fixed and sticky keep working).
      // GSAP's ticker drives it so ScrollTrigger reads the same scroll position every frame.
      const lenis = new Lenis({ anchors: { offset: -24 } /* on top of each section's scroll-margin */, lerp: 0.1 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      gsap.set("[data-ll-reveal]", { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch("[data-ll-reveal]", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.08,
            overwrite: true,
            clearProps: "transform", // hand transform back to CSS so hover lifts work
          }),
      });

      for (const el of gsap.utils.toArray<HTMLElement>(".ll-dark .ll-h2")) {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true, // re-split when the font loads or the width changes
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      }

      const counters = gsap.utils.toArray<HTMLElement>("[data-ll-count]");
      const finals = counters.map((el) => el.textContent ?? "");
      counters.forEach((el, i) => {
        const suffix = finals[i].replace(/^[\d.]+/, "");
        const n = { v: 0 };
        el.textContent = `0${suffix}`;
        gsap.to(n, {
          v: Number.parseFloat(finals[i]),
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => {
            el.textContent = `${Math.round(n.v)}${suffix}`;
          },
        });
      });

      for (const el of gsap.utils.toArray<HTMLElement>("[data-ll-parallax]")) {
        gsap.to(el, {
          yPercent: -10,
          scale: 0.96,
          ease: "none",
          scrollTrigger: { trigger: el.closest("section") ?? el, start: "top top", end: "bottom top", scrub: true },
        });
      }

      for (const el of gsap.utils.toArray<HTMLElement>("[data-ll-scrub]")) {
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
      }

      return () => {
        counters.forEach((el, i) => {
          el.textContent = finals[i]; // a reverted counter must not stay at "0%"
        });
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });

    // Trigger positions are measured before the web font swaps in; re-measure once it has.
    // Arriving from another page via /#section: the browser jumps before fonts and
    // layout settle, so it lands short. Jump again once they have.
    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
      const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
      if (target) target.scrollIntoView();
    });

    return () => mm.revert();
  }, []);

  return null;
}
