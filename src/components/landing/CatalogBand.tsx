import React from "react";
import { SamplePlaylists } from "./SamplePlaylists";

// The page's one solid-accent block: teal with dark ink (#04201d on #4ECDC4 is 9:1).
// Copy on the left, the four playable playlists on the right; stacked on phones.
// grid-cols-1 (minmax(0,1fr)) stops the swipe row from stretching the column on phones.
export const CatalogBand = () => (
  <section className="ll-on-teal overflow-hidden bg-[#4ECDC4] py-24 text-[#04201d] md:py-32">
    <div className="ll-container grid max-w-[1200px] grid-cols-1 items-center gap-12 md:grid-cols-[5fr_6fr] md:gap-16">
      <div data-ll-reveal>
        <h2 className="ll-h2">Sound great, all day</h2>
        <p className="mt-6 max-w-[44ch] text-lg leading-relaxed">
          1,000+ licensed tracks, refreshed every week, with playlists built for every part of the day: from happy hour to late night.
        </p>
        <p className="mt-8 text-sm font-medium text-[#04201d]/70">Tap a playlist to hear a track from it.</p>
      </div>
      {/* Phones: cancel the container padding so the card row swipes edge to edge. */}
      <div className="-mx-6 md:mx-0">
        <SamplePlaylists />
      </div>
    </div>
  </section>
);
