"use client";

import React from "react";
import Image from "next/image";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

type Cover = { _id: string; name: string; artist?: string; coverImage: string };

// One row of covers, rendered twice and slid by -50% (ll-marquee) so the loop has no
// seam. `reverse` runs it left to right. Reduced motion: a single row you scroll.
const Row = ({ covers, reverse }: { covers: Cover[]; reverse?: boolean }) => (
  <div className="group motion-reduce:overflow-x-auto">
    <ul
      // Direction goes inside the shorthand: a separate animation-direction class loses to it.
      className={`flex w-max group-hover:[animation-play-state:paused] ${reverse ? "motion-safe:animate-[ll-marquee_90s_linear_infinite_reverse]" : "motion-safe:animate-[ll-marquee_90s_linear_infinite]"}`}
    >
      {[false, true].flatMap((hidden) =>
        covers.map((c) => (
          // pr-5 rather than gap: both halves must be exactly equal for the -50% loop.
          <li key={`${c._id}-${hidden}`} aria-hidden={hidden || undefined} className={`w-[180px] shrink-0 pr-5 md:w-[212px] ${hidden ? "motion-reduce:hidden" : ""}`}>
            {/* Jamendo covers are already small; unoptimized skips the image optimiser's quota. */}
            <Image src={c.coverImage} alt="" width={192} height={192} unoptimized loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
            <p className="mt-3 truncate text-sm font-medium">{c.name}</p>
            {c.artist && <p className="truncate text-xs text-ll-text-3">{c.artist}</p>}
          </li>
        )),
      )}
    </ul>
  </div>
);

// Real cover art from the catalogue in three rows: left to right, right to left, left to right.
export const AlbumStrip = () => {
  const covers = useQuery(api.tracks.landingCovers);
  if (!covers?.length) return null;
  const third = Math.ceil(covers.length / 3);

  return (
    <section aria-label="Tracks in the catalogue" className="overflow-hidden py-24 md:py-32">
      <p className="ll-container ll-eyebrow mb-8">Now in the catalogue</p>
      <div className="grid gap-8 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <Row covers={covers.slice(0, third)} reverse />
        <Row covers={covers.slice(third, third * 2)} />
        <Row covers={covers.slice(third * 2)} reverse />
      </div>
    </section>
  );
};
