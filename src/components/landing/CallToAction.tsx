import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Teal band with dark ink: #04201d on #4ECDC4 → #2CB5B0 stays above 7:1.
export const CallToAction = () => (
  <section className="ll-container max-w-[1320px] pb-24 md:pb-36">
    <div
      data-ll-reveal
      className="ll-on-teal relative overflow-hidden rounded-[2rem] px-6 py-16 text-[#04201d] md:px-16 md:py-24"
      style={{ background: "linear-gradient(120deg, #4ECDC4 0%, #2CB5B0 100%)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 mix-blend-multiply"
        style={{ backgroundImage: "url('/images/LL soundwave3.png')" }}
      />

      <div className="relative max-w-2xl">
        <h2 className="ll-h2">Start playing today</h2>
        <p className="mt-5 text-lg leading-relaxed md:text-xl">
          Protect your brand and your guests&apos; experience with commercially licensed music. Free for your first month, no credit card required.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/signup" className="ll-btn ll-btn-ink">
            Start free trial <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <a href="#pricing" className="ll-link rounded-sm text-base font-medium underline underline-offset-4 hover:no-underline">
            View pricing
          </a>
        </div>
      </div>
    </div>
  </section>
);
