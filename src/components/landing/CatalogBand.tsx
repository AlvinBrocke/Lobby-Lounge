import React from "react";
import { SamplePlaylists } from "./SamplePlaylists";

// The page's one solid-accent block: teal with dark ink (#04201d on #4ECDC4 is 9:1).
export const CatalogBand = () => (
  <section className="ll-on-teal relative overflow-hidden bg-[#4ECDC4] text-[#04201d]">
    <div aria-hidden className="absolute inset-y-0 left-1/2 hidden w-px bg-[#04201d]/20 md:block" />

    <div className="ll-container relative grid max-w-[1320px] gap-8 py-20 md:grid-cols-2 md:gap-24 md:py-28" data-ll-reveal>
      <div>
        <p className="ll-eyebrow !text-[#04201d]/70">The catalogue</p>
        <h2 className="ll-h2 mt-5">Sound great, all day</h2>
      </div>
      <p className="text-lg leading-relaxed md:pt-12">
        1,000+ licensed tracks, refreshed every week, with playlists built for every part of the day: from happy hour to late night.
      </p>
    </div>

    <div className="relative border-t border-[#04201d]/20 pb-24 pt-16 md:pb-32">
      <SamplePlaylists />
      <p className="mt-14 text-center text-sm text-[#04201d]/70">Tap a playlist to hear a track from it.</p>
    </div>
  </section>
);
