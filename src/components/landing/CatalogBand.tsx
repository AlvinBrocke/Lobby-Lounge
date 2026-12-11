import React from "react";
import Image from "next/image";

// Each montage tile is a 511×689 slice with the label baked in. The card inside
// sits at a different x-offset per slice, so `crop` records where it is
// (source px) and the tile is scaled/offset to show just the card.
const TILE = 216;
// montage-tile-0.jpg is a duplicate Evening Rush card (no Day-Time slice exists), so it is left out.
const tiles = [
  { src: "/images/montage-tile-1.jpg", label: "Happy Hour", sub: "Early evening", crop: { left: 55, top: 92, size: 455 } },
  { src: "/images/montage-tile-2.jpg", label: "Evening Rush", sub: "Dinner service", crop: { left: 22, top: 91, size: 459 } },
  { src: "/images/montage-tile-3.jpg", label: "Late-Night", sub: "After hours", crop: { left: 0, top: 93, size: 458 } },
  { src: "/images/montage-tile-4.jpg", label: "Weekly Rotation", sub: "Fresh every week", crop: { left: 0, top: 95, size: 454 } },
];
const SRC_W = 511;
const SRC_H = 689;
// Vertical offsets give the row a wave instead of a flat strip (desktop only).
const lift = ["md:translate-y-8", "md:-translate-y-4", "md:translate-y-2", "md:translate-y-10"];

export const CatalogBand = () => (
  <section className="relative overflow-hidden bg-ll-paper-2 py-24 md:py-36">
    <div data-ll-reveal className="ll-container text-center">
      <h2 className="ll-h2">Sound great, all day</h2>
      <p className="ll-lead mx-auto mt-5">
        1,000+ licensed tracks, refreshed every week and built for every part of the day.
      </p>
    </div>

    <ul className="mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-12 md:mt-20 md:justify-center md:overflow-visible md:px-0">
      {tiles.map((tile, i) => (
        <li key={tile.label} data-ll-reveal className="snap-center">
          {/* Offset lives on the figure: GSAP owns the li's transform. */}
          <figure className={lift[i]}>
            <div className="relative aspect-square overflow-hidden rounded-2xl ring-1 ring-ll-line" style={{ width: TILE }}>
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
            <figcaption className="mt-3 text-sm text-ll-text-2">{tile.sub}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  </section>
);
