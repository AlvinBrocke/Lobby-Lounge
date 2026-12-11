"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

const links = [
  // Same order as the sections on the page, so the scroll-spy dots advance left to right.
  { label: "Business types", href: "/#business-types" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Licensing", href: "/#licensing" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Blog", href: "/blog" },
  { label: "Help", href: "/help" },
];

const EASE = "duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

// Transparent full-width bar at the top. Once scrolled it condenses into a frosted
// pill where each link shrinks to a dot, except the section in view (or the one
// hovered / focused), which shows its label. A bar along the top tracks scroll progress.
export const Navigation = () => {
  const [stuck, setStuck] = useState(false);
  const [current, setCurrent] = useState<string | null>(null); // section in view
  const [pointed, setPointed] = useState<string | null>(null); // hovered or focused link
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setStuck(window.scrollY > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // Written straight to the DOM: no React re-render on every scroll frame.
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy: a section counts as current while it crosses the middle band of the viewport.
  useEffect(() => {
    const sections = links
      .map(({ href }) => href.startsWith("/#") && document.getElementById(href.slice(2)))
      .filter(Boolean) as HTMLElement[];
    if (!sections.length) return; // pages without these sections (legal, blog) just show dots
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(`/#${e.target.id}`);
          else setCurrent((c) => (c === `/#${e.target.id}` ? null : c));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const s of sections) io.observe(s);
    return () => io.disconnect();
  }, []);

  const open = pointed ?? current;

  return (
    <header className="ll-nav-in pointer-events-none fixed inset-x-0 top-0 z-50">
      <div aria-hidden className="h-1.5 w-full">
        <div ref={progress} className="h-full w-full origin-left scale-x-0 bg-ll-teal-ink transition-transform duration-200" />
      </div>

      <div className={cn("ll-container transition-[padding]", EASE, stuck ? "pt-4" : "pt-6")}>
        <div
          className={cn(
            "pointer-events-auto mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-6 rounded-full border transition-all",
            EASE,
            stuck
              ? "max-w-[660px] border-ll-line bg-[color-mix(in_srgb,var(--ll-paper)_55%,transparent)] py-2 pl-5 pr-2 backdrop-blur-[27px]"
              : "max-w-full border-transparent bg-transparent py-1.5 pl-0 pr-0"
          )}
        >
          <Link href="/" className="ll-link ll-logo justify-self-start rounded-md">
            {/* Both logos ship; CSS shows the one that suits the page theme (.ll-dark). */}
            <Image src="/images/ll-logo-color.png" alt="Lobby & Lounge" width={76} height={32} className="ll-on-light block h-8 w-auto" priority />
            <Image src="/images/ll-logo-white.png" alt="Lobby & Lounge" width={76} height={32} className="ll-on-dark h-8 w-auto" priority />
          </Link>

          <nav aria-label="Main" className="hidden items-center lg:flex" onMouseLeave={() => setPointed(null)}>
            {links.map(({ label, href }) => {
              const collapsed = stuck && open !== href;
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={current === href ? "location" : undefined}
                  onMouseEnter={() => setPointed(href)}
                  onFocus={() => setPointed(href)}
                  onBlur={() => setPointed(null)}
                  className={cn(
                    "ll-link group relative flex h-9 items-center justify-center rounded-full text-[15px] font-medium transition-all",
                    EASE,
                    stuck ? "min-w-[21px] px-2" : "px-3",
                    open === href ? "text-ll-text" : "text-ll-text-2 hover:text-ll-text"
                  )}
                >
                  {/* The label stays in the accessibility tree when collapsed; only its width and opacity change. */}
                  <span
                    className={cn(
                      "overflow-hidden whitespace-nowrap transition-all",
                      EASE,
                      collapsed ? "max-w-0 opacity-0" : "max-w-[9rem] opacity-100"
                    )}
                  >
                    {label}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute h-[5px] w-[5px] rounded-full bg-ll-text transition-all group-hover:scale-150",
                      EASE,
                      collapsed ? "scale-100 opacity-100" : "scale-50 opacity-0"
                    )}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 justify-self-end">
            <Link
              href="/signin"
              className={cn(
                "ll-link hidden rounded-sm text-[15px] font-medium text-ll-text-2 hover:text-ll-text",
                !stuck && "sm:block" // the pill keeps only the primary action, like the reference
              )}
            >
              Log in
            </Link>
            <Link href="/signup" className="ll-btn ll-btn-primary h-10 px-5">
              <span className="ll-roll"><span>Start free trial</span></span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
