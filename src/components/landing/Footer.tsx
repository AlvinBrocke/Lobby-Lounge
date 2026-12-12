import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FooterParallax } from "./FooterParallax";

const footerCols = [
  {
    title: "Product",
    links: [
      { label: "Business types", href: "/#business-types" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Licensing", href: "/#licensing" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Research", href: "/#results" },
      { label: "Talk to sales", href: "mailto:hello@lobbylounge.com" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Help Center", href: "/help" },
    ],
  },
];

// Bottom-row legal links. "Do Not Sell or Share" is required by the Privacy
// Policy (§11.B.4) and Cookies Policy (§4); it deep-links to the opt-out toggle.
const legalLinks = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Cookies", href: "/cookies" },
  { label: "Do Not Sell or Share My Personal Information", href: "/privacy#do-not-sell" },
];

// Progressive blur over the big wordmark: stacked backdrop blurs, each masked to
// start lower than the last, so the logo goes from sharp at the top to soft at the
// cropped bottom edge. (One blur layer with a gradient mask looks banded.)
const blurSteps = [
  { blur: 2, from: 35 },
  { blur: 6, from: 48 },
  { blur: 14, from: 60 },
  { blur: 28, from: 72 },
];

export const Footer = () => (
  <div data-ll-footer className="relative overflow-hidden border-t border-ll-line bg-ll-paper-2">
  <footer data-ll-footer-inner className="pt-16 text-ll-text">
    <div className="ll-container">
      <div className="grid gap-10 border-b border-ll-line pb-12 sm:grid-cols-2 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div>
          <Link href="/" className="ll-link inline-block rounded-md">
            <Image src="/images/ll-logo-color.png" alt="Lobby & Lounge" width={71} height={30} className="ll-on-light h-[30px] w-auto" />
            <Image src="/images/ll-logo-white.png" alt="Lobby & Lounge" width={71} height={30} className="ll-on-dark h-[30px] w-auto" />
          </Link>
          <p className="mt-4 max-w-[280px] text-sm leading-relaxed text-ll-text-2">
            Fully licensed, expertly curated background music for hospitality. Set the perfect atmosphere across every space.
          </p>
        </div>

        {footerCols.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h4 className="text-sm font-medium text-ll-text">{col.title}</h4>
            <ul className="mt-4 grid gap-3">
              {col.links.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} className="ll-link rounded-sm text-sm text-ll-text-2 hover:text-ll-text">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-sm text-ll-text-2">
        <span>© 2026 Lobby &amp; Lounge. All rights reserved.</span>
        <span className="flex flex-wrap gap-x-5 gap-y-2">
          {legalLinks.map(({ label, href }) => (
            <Link key={href} href={href} className="ll-link rounded-sm hover:text-ll-text">
              {label}
            </Link>
          ))}
        </span>
      </div>

      {/* Decorative: the full-width wordmark, cropped by the bottom edge and blurred toward it. */}
      <div aria-hidden className="relative mt-16 h-[clamp(130px,33vw,400px)] select-none overflow-hidden">
        <Image src="/images/ll-logo-color.png" alt="" width={1548} height={652} sizes="(max-width: 1200px) 100vw, 1200px" className="ll-on-light w-full" />
        <Image src="/images/ll-logo-white.png" alt="" width={1548} height={652} sizes="(max-width: 1200px) 100vw, 1200px" className="ll-on-dark w-full" />
        {blurSteps.map(({ blur, from }) => (
          <div
            key={blur}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              maskImage: `linear-gradient(to bottom, transparent ${from}%, #000 ${from + 25}%)`,
              WebkitMaskImage: `linear-gradient(to bottom, transparent ${from}%, #000 ${from + 25}%)`,
            }}
          />
        ))}
        {/* Fade the last of it into the footer background. */}
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-b from-transparent to-ll-paper-2" />
      </div>
    </div>
  </footer>
  <div data-ll-footer-dim aria-hidden className="pointer-events-none absolute inset-0 bg-ll-paper opacity-0" />
  <FooterParallax />
  </div>
);
