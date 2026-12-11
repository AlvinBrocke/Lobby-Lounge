"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

const links = [
  { label: "Licensing", href: "/#licensing" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Business types", href: "/#business-types" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Blog", href: "/blog" },
  { label: "Help", href: "/help" },
];

// Transparent full-width bar at the top; once scrolled it condenses into a frosted
// floating pill, hides while scrolling down and returns on any scroll up.
export const Navigation = () => {
  const [stuck, setStuck] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setStuck(y > 8);
      if (Math.abs(y - lastY) > 6) setHidden(y > lastY && y > 400); // ignore jitter; never hide near the top
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-50 transition-[transform,padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        stuck ? "py-3" : "py-5",
        hidden && "-translate-y-full focus-within:translate-y-0" // tabbing into it brings it back
      )}
    >
      <div className="ll-container">
        <div
          className={cn(
            "pointer-events-auto mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-6 rounded-full border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            stuck
              ? "max-w-[860px] border-ll-line bg-[color-mix(in_srgb,var(--ll-paper)_70%,transparent)] py-2 pl-5 pr-2 backdrop-blur-xl"
              : "max-w-full border-transparent bg-transparent py-1.5 pl-0 pr-0"
          )}
        >
          <Link href="/" className="ll-link justify-self-start rounded-md">
            {/* Both logos ship; CSS shows the one that suits the page theme (.ll-dark). */}
            <Image src="/images/ll-logo-color.png" alt="Lobby & Lounge" width={76} height={32} className="ll-on-light block h-8 w-auto" priority />
            <Image src="/images/ll-logo-white.png" alt="Lobby & Lounge" width={76} height={32} className="ll-on-dark h-8 w-auto" priority />
          </Link>

          <nav aria-label="Main" className={cn("hidden items-center transition-[gap] duration-500 lg:flex", stuck ? "gap-1" : "gap-3")}>
            {links.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="ll-link group relative rounded-full px-3 py-1.5 text-[15px] font-medium text-ll-text-2 transition-colors hover:text-ll-text"
              >
                {label}
                <span
                  aria-hidden
                  className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 scale-50 rounded-full bg-current opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100"
                />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4 justify-self-end">
            <Link
              href="/signin"
              className="ll-link hidden rounded-sm text-[15px] font-medium text-ll-text-2 hover:text-ll-text sm:block"
            >
              Log in
            </Link>
            <Link href="/signup" className="ll-btn ll-btn-primary h-10 px-5">
              Start free trial
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
