import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FooterParallax } from "./FooterParallax";
import { SALES_URL } from "@/lib/site";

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
      { label: "Talk to sales", href: SALES_URL },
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

export const Footer = () => (
  <div data-ll-footer className="relative overflow-hidden border-t border-ll-line bg-ll-paper-2">
  <footer data-ll-footer-inner className="pt-16 pb-10 text-ll-text">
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
                  <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })} className="ll-link rounded-sm text-sm text-ll-text-2 hover:text-ll-text">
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
    </div>
  </footer>
  <div data-ll-footer-dim aria-hidden className="pointer-events-none absolute inset-0 bg-ll-paper opacity-0" />
  <FooterParallax />
  </div>
);
