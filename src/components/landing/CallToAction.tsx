import React from "react";
import Link from "next/link";
import { SALES_URL } from "@/lib/site";

// Closing section echoes the hero: rings and a teal glow behind a centred headline.
export const CallToAction = () => (
  <section className="relative isolate overflow-hidden py-32 md:py-44">
    <div aria-hidden className="ll-rings pointer-events-none absolute inset-0 -z-10 [background-position:center_80%]" />
    <div
      aria-hidden
      className="pointer-events-none absolute bottom-[-400px] left-1/2 -z-10 h-[800px] w-[1100px] -translate-x-1/2 rounded-full opacity-60"
      style={{ background: "radial-gradient(closest-side, rgba(44,181,176,.5), rgba(21,31,108,.3) 55%, transparent)" }}
    />

    <div className="ll-container text-center" data-ll-reveal>
      <h2 className="ll-h1 mx-auto max-w-4xl">Start playing today</h2>
      <p className="ll-lead mx-auto mt-7 md:text-lg">
        Protect your brand and your guests&apos; experience with commercially licensed music. Free for your first month, no credit card required.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <Link href="/signup" className="ll-btn ll-btn-primary ll-btn-lg">
          <span className="ll-roll"><span>Start free trial</span></span>
        </Link>
        <a href={SALES_URL} target="_blank" rel="noopener" className="ll-btn ll-btn-secondary ll-btn-lg">
          <span className="ll-roll"><span>Talk to sales</span></span>
        </a>
      </div>
    </div>
  </section>
);
