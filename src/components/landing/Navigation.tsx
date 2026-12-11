"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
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
  const menu = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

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

  // The mobile menu is a modal <dialog>: the browser traps focus, closes it on Escape,
  // makes the page behind inert and returns focus to the toggle. Close it if the
  // window widens past the breakpoint, where the menu button disappears.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && menu.current?.close();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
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
            "pointer-events-auto mx-auto grid grid-cols-[1fr_auto] items-center gap-3 rounded-full border transition-all sm:gap-6 lg:grid-cols-[1fr_auto_1fr]",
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

          <div className="flex items-center gap-2 justify-self-end sm:gap-4">
            <Link
              href="/signin"
              className={cn(
                "ll-link hidden rounded-sm text-[15px] font-medium text-ll-text-2 hover:text-ll-text",
                !stuck && "sm:block" // the pill keeps only the primary action, like the reference
              )}
            >
              Log in
            </Link>
            <Link href="/signup" className="ll-btn ll-btn-primary h-10 px-4 sm:px-5">
              <span className="ll-roll"><span>Start free trial</span></span>
            </Link>
            <button
              type="button"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="ll-mobile-menu"
              onClick={() => {
                menu.current?.showModal();
                setMenuOpen(true);
              }}
              className="ll-btn h-10 w-10 shrink-0 border border-ll-line p-0 text-ll-text lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <dialog
        ref={menu}
        id="ll-mobile-menu"
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => setMenuOpen(false)}
        className="ll-menu pointer-events-auto m-0 h-[100dvh] max-h-none w-full max-w-none bg-ll-paper p-0 text-ll-text"
      >
        <div className="ll-container flex min-h-full flex-col pb-8 pt-7">
          <div className="flex items-center justify-between">
            <Image src="/images/ll-logo-color.png" alt="" width={76} height={32} className="ll-on-light block h-8 w-auto" />
            <Image src="/images/ll-logo-white.png" alt="" width={76} height={32} className="ll-on-dark h-8 w-auto" />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => menu.current?.close()}
              className="ll-btn h-10 w-10 border border-ll-line p-0 text-ll-text"
            >
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </button>
          </div>

          <nav aria-label="Mobile" className="mt-14 flex flex-col">
            {links.map(({ label, href }, i) => (
              <a
                key={href}
                href={href}
                onClick={() => menu.current?.close()}
                aria-current={current === href ? "location" : undefined}
                className="ll-link ll-menu-item flex items-center justify-between border-b border-ll-line py-4 text-[32px] font-normal leading-tight tracking-[-0.04em] text-ll-text-2 hover:text-ll-text aria-[current]:text-ll-text"
                style={{ "--d": `${0.06 + i * 0.05}s` } as React.CSSProperties}
              >
                {label}
                {current === href && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ll-teal-ink" />}
              </a>
            ))}
          </nav>

          <div className="ll-menu-item mt-auto grid gap-3 pt-10" style={{ "--d": "0.4s" } as React.CSSProperties}>
            <Link href="/signin" className="ll-btn ll-btn-secondary ll-btn-lg w-full">
              <span className="ll-roll"><span>Log in</span></span>
            </Link>
            <Link href="/signup" className="ll-btn ll-btn-primary ll-btn-lg w-full">
              <span className="ll-roll"><span>Start free trial</span></span>
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
};
