"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { PUBLIC_PAGE as SITE } from "@/lib/site";

const COVERED = "inset(0% 0% 0% 0%)";

// Logo cover page transition. Lives in the root layout so it survives navigation:
// a link click between public pages is intercepted, a dark panel wipes up over the
// page with the LL mark in the middle, the route changes underneath it, then the
// panel carries on upward to reveal the new page. The first public page of a session
// also opens behind the cover (see introScript in lib/site.ts). Skipped under reduced motion.
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const cover = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const busy = useRef(false); // a transition is in flight
  const target = useRef<string | null>(null); // pathname we're navigating to

  // First load: the inline script already showed the cover (html[data-ll-intro]).
  // Bring the logo in, hold until fonts are ready (at least ~1s), then lift it.
  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-ll-intro")) return;
    sessionStorage.setItem("ll-intro", "1");
    busy.current = true;
    gsap.set(cover.current, { visibility: "visible" });
    gsap.fromTo(logo.current, { opacity: 0, scale: 0.85, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.6, ease: "power3.out" });
    const minHold = new Promise((r) => setTimeout(r, 1000));
    Promise.all([minHold, document.fonts.ready]).then(() => reveal());
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (busy.current || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab / window
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page: let anchors scroll
      if (!SITE.test(location.pathname) || !SITE.test(url.pathname)) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Capture phase on document runs before React's root listener, so stopping
      // here keeps next/link from navigating before the cover is up.
      e.preventDefault();
      e.stopPropagation();
      busy.current = true;
      target.current = url.pathname;

      gsap
        .timeline({ onComplete: () => router.push(url.pathname + url.search + url.hash) })
        .set(cover.current, { visibility: "visible", clipPath: "inset(100% 0% 0% 0%)" })
        .to(cover.current, { clipPath: COVERED, duration: 0.6, ease: "power3.inOut" })
        .fromTo(logo.current, { opacity: 0, scale: 0.85, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.5, ease: "power3.out" }, "-=0.25");

      // Never leave the screen covered if the route doesn't change (error, same route).
      window.setTimeout(() => busy.current && target.current && reveal(), 4000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  function reveal() {
    target.current = null;
    // Unpauses the page's entrance animations (.ll-rise, nav) as the cover lifts.
    document.documentElement.removeAttribute("data-ll-intro");
    gsap
      .timeline({ onComplete: () => { busy.current = false; } })
      .to(logo.current, { opacity: 0, scale: 1.08, duration: 0.35, ease: "power2.in" }, 0.15)
      .to(cover.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.7, ease: "power3.inOut" }, 0.3)
      .set(cover.current, { visibility: "hidden" });
  }

  // The new route has rendered under the cover: give it two frames to paint, then reveal.
  useEffect(() => {
    if (!busy.current || pathname !== target.current) return;
    requestAnimationFrame(() => requestAnimationFrame(reveal));
  }, [pathname]);

  return (
    <div
      ref={cover}
      aria-hidden
      className="ll-cover fixed inset-0 z-[100] grid place-items-center bg-[#0D0D0D]"
      style={{ clipPath: COVERED }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(40% 40% at 50% 50%, rgba(44,181,176,.18), transparent 70%)" }}
      />
      <div ref={logo} className="relative opacity-0">
        {/* Plain <img>: it must already be loaded when the cover appears, so no lazy loading. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {/* The LL mark from "LL White on Black Logo.png" with the dark circle removed. */}
        <img src="/logos/ll-mark-white.png" alt="" width={426} height={559} className="h-16 w-auto md:h-20" />
      </div>
    </div>
  );
}
