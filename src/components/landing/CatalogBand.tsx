import React from "react";
import Image from "next/image";

// Each montage tile is a 511×689 slice with the label baked in. The card inside
// sits at a different x-offset per slice, so `crop` records where it is
// (source px) and the tile is scaled/offset to show just the card.
const TILE = 240;
// montage-tile-0.jpg is a duplicate Evening Rush card (no Day-Time slice exists), so it is left out.
const tiles = [
  { src: "/images/montage-tile-1.jpg", label: "Happy Hour", crop: { left: 55, top: 92, size: 455 } },
  { src: "/images/montage-tile-2.jpg", label: "Evening Rush", crop: { left: 22, top: 91, size: 459 } },
  { src: "/images/montage-tile-3.jpg", label: "Late-Night", crop: { left: 0, top: 93, size: 458 } },
  { src: "/images/montage-tile-4.jpg", label: "Weekly Rotation", crop: { left: 0, top: 95, size: 454 } },
];
const SRC_W = 511;
const SRC_H = 689;
// Fan the covers out from the middle (desktop only).
const fan = ["md:-rotate-[9deg] md:translate-y-8", "md:-rotate-[3deg]", "md:rotate-[3deg]", "md:rotate-[9deg] md:translate-y-8"];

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
      <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 md:justify-center md:gap-0 md:overflow-visible md:px-0">
        {tiles.map((tile, i) => (
          <li key={tile.label} data-ll-reveal className="shrink-0 snap-center md:-mx-3">
            <div
              className={`relative aspect-square overflow-hidden rounded-[20px] shadow-[0_30px_60px_-20px_rgba(4,32,29,.55)] ${fan[i]}`}
              style={{ width: TILE }}
            >
              <Image
                src={tile.src}
                alt={`${tile.label} playlist cover`}
                width={SRC_W}
                height={SRC_H}
                className="absolute block max-w-none"
                style={{
                  width: SRC_W * (TILE / tile.crop.size),
                  height: SRC_H * (TILE / tile.crop.size),
                  left: -tile.crop.left * (TILE / tile.crop.size),
                  top: -tile.crop.top * (TILE / tile.crop.size),
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
