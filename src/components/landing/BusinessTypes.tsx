import React from "react";
import { BedDouble, Coffee, UtensilsCrossed, Martini, ShoppingBag, Flower2 } from "lucide-react";

const types = [
  { title: "Hotels & lobbies", desc: "Calm, polished sound from check-in to late-night arrivals.", icon: BedDouble },
  { title: "Cafés & coffee shops", desc: "Bright mornings, mellow afternoons, at the pace of the day.", icon: Coffee },
  { title: "Restaurants", desc: "Set the mood for lunch and dinner without touching a dial mid-shift.", icon: UtensilsCrossed },
  { title: "Bars & lounges", desc: "Build energy through happy hour and keep it going into the night.", icon: Martini },
  { title: "Retail", desc: "Music that fits your brand keeps shoppers browsing longer.", icon: ShoppingBag },
  { title: "Spas & wellness", desc: "Low-tempo sound that lets guests switch off as they walk in.", icon: Flower2 },
];

// The page's one marquee. Pauses on hover/focus; under reduced motion it becomes a plain scroll row.
export const BusinessTypes = () => (
  <section id="business-types" className="scroll-mt-20 py-16 md:py-24">
    <h2 data-ll-reveal className="ll-container text-center text-lg font-medium text-ll-text-2">
      Built for the places people gather
    </h2>

    {/* WCAG 2.2.2: moving content needs a pause. A native checkbox works on touch and keyboard with no JS. */}
    <div className="ll-container mt-4 flex justify-center">
      <label className="ll-link inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1 text-sm text-ll-text-2 hover:text-ll-text has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ll-teal-ink">
        <input type="checkbox" className="ll-marquee-pause sr-only" />
        Pause scrolling
      </label>
    </div>

    <div className="ll-marquee ll-fade-x mt-6 overflow-hidden">
      <ul className="ll-track flex w-max gap-4 px-2">
        {[...types, ...types].map(({ title, desc, icon: Icon }, i) => (
          <li
            key={`${title}-${i >= types.length ? "b" : "a"}`}
            aria-hidden={i >= types.length}
            className="ll-glass flex w-[320px] shrink-0 items-start gap-4 rounded-2xl p-5"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[rgba(78,205,196,.12)] text-ll-teal-ink">
              <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div>
              <h3 className="text-base font-semibold tracking-tight">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ll-text-2">{desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
