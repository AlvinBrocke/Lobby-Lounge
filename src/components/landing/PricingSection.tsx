import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

const plan = {
  name: "L&L Basic",
  price: "$20",
  period: "/ month",
  tag: "Free for 1 month",
  desc: "Everything a single venue needs to sound great.",
  features: [
    "Full licensed catalogue: 1,000+ tracks",
    "Curated playlists & weekly scheduling",
    "Your own playlists",
    "Web app on any device",
    "No credit card to start, cancel anytime",
  ],
};

export const PricingSection = () => (
  <section id="pricing" className="relative isolate scroll-mt-20 overflow-hidden py-24 md:py-36">
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-3xl"
      style={{ background: "radial-gradient(closest-side, #2CB5B0, transparent)" }}
    />

    <div className="ll-container text-center" data-ll-reveal>
      <p className="ll-eyebrow">Pricing</p>
      <h2 className="ll-h2 mt-5">One simple plan</h2>
      <p className="ll-lead mx-auto mt-5">
        Free for your first month. No credit card, no commitment. Add a payment method only when your trial ends.
      </p>
    </div>

    <article data-ll-reveal className="ll-card mx-auto mt-14 w-[calc(100%-48px)] max-w-[480px] p-8 md:p-10">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-base font-semibold">{plan.name}</h3>
        <span className="rounded-full bg-[rgba(78,205,196,.14)] px-3 py-1 text-sm font-medium text-ll-teal-ink">
          {plan.tag}
        </span>
      </div>

      <p className="mt-8 flex items-baseline gap-2">
        <span className="text-7xl font-light tracking-[-0.05em] tabular-nums">{plan.price}</span>
        <span className="text-base text-ll-text-2">{plan.period}</span>
      </p>
      <p className="mt-3 text-base text-ll-text-2">{plan.desc}</p>

      <ul className="mt-8 grid gap-3 border-t border-ll-line pt-8">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-3 text-base leading-snug">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-ll-teal-ink" strokeWidth={2.25} aria-hidden /> {f}
          </li>
        ))}
      </ul>

      <Link href="/signup" className="ll-btn ll-btn-primary mt-10 w-full">
        <span className="ll-roll"><span>Start free trial</span></span>
      </Link>
      <p className="mt-5 text-center text-sm text-ll-text-2">
        Prices in USD. Music pauses at the end of your free month until a payment method is added.
      </p>
    </article>
  </section>
);
