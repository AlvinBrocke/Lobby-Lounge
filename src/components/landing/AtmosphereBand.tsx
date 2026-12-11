import React from "react";
import Link from "next/link";
import { HeroCanvas } from "./HeroCanvas";

// Full-bleed band with a centred headline and a wide pill, over the same moving 3D surface as the hero.
export const AtmosphereBand = () => (
  <section className="relative isolate overflow-hidden py-32 md:py-48">
    <div
      aria-hidden
      className="absolute inset-0 -z-20"
      style={{ background: "radial-gradient(ellipse 70% 80% at 50% 100%, #13706c 0%, #0f2a4a 45%, #0D0D0D 80%)" }}
    />
    <HeroCanvas className="absolute inset-0 -z-10 h-full w-full" />
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-[var(--ll-paper)] to-transparent" />

    <div className="ll-container text-center" data-ll-reveal>
      <h2 className="ll-h2 mx-auto max-w-3xl">Set the perfect atmosphere in minutes</h2>
      <Link href="/signup" className="ll-btn ll-btn-ink ll-btn-lg mt-12 w-full max-w-[340px]">
        <span className="ll-roll"><span>Start free trial</span></span>
      </Link>
    </div>
  </section>
);
