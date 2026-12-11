import React from "react";
import { BedDouble, Coffee, UtensilsCrossed, Martini, ShoppingBag, Flower2 } from "lucide-react";

const types = [
  { title: "Hotels", icon: BedDouble },
  { title: "Cafés", icon: Coffee },
  { title: "Restaurants", icon: UtensilsCrossed },
  { title: "Bars & lounges", icon: Martini },
  { title: "Retail", icon: ShoppingBag },
  { title: "Spas", icon: Flower2 },
];

// A static row in the hero, in the spot where a partner-logo strip usually sits.
export const BusinessTypes = () => (
  <div id="business-types" className="scroll-mt-28">
    <h2 className="ll-eyebrow">Built for the places people gather</h2>
    <ul className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-x-10 gap-y-5">
      {types.map(({ title, icon: Icon }) => (
        <li key={title} className="flex items-center gap-2.5 text-lg font-medium tracking-tight text-ll-text-2">
          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          {title}
        </li>
      ))}
    </ul>
  </div>
);
