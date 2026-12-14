"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useQuery } from "convex/react";
import { Pause, Play } from "lucide-react";
import { api } from "@convex/_generated/api";

const TILE = 240;
// Fan the covers out from the middle (desktop only).
const fan = ["md:-rotate-[9deg] md:translate-y-8", "md:-rotate-[3deg]", "md:rotate-[3deg]", "md:rotate-[9deg] md:translate-y-8"];

// Each montage tile is a 511×689 slice with the label baked in; `crop` is where the
// card sits in it. Shown until the samples load, or if the catalogue is empty.
const tiles = [
  { src: "/images/montage-tile-1.jpg", label: "Happy Hour", crop: { left: 55, top: 92, size: 455 } },
  { src: "/images/montage-tile-2.jpg", label: "Evening Rush", crop: { left: 22, top: 91, size: 459 } },
  { src: "/images/montage-tile-3.jpg", label: "Late-Night", crop: { left: 0, top: 93, size: 458 } },
  { src: "/images/montage-tile-4.jpg", label: "Weekly Rotation", crop: { left: 0, top: 95, size: 454 } },
];
const SRC_W = 511;
const SRC_H = 689;

const card = "relative aspect-square overflow-hidden rounded-[20px] shadow-[0_30px_60px_-20px_rgba(4,32,29,.55)]";

// Four curated playlists a signed-out visitor can try: tap a cover to hear one track.
export const SamplePlaylists = () => {
  const samples = useQuery(api.playlists.landingSamples);
  const audio = useRef<HTMLAudioElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  // Stop the sample once the band scrolls away.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && audio.current?.pause());
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggle = (id: string, src: string) => {
    const a = audio.current;
    if (!a) return;
    if (playing === id) return a.pause();
    a.src = src; // one shared element, so starting a card stops the previous one
    a.play().then(() => setPlaying(id), () => setPlaying(null));
  };

  return (
    <>
      <audio ref={audio} preload="none" onPause={() => setPlaying(null)} onEnded={() => setPlaying(null)} />
      <ul ref={list} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 md:justify-center md:gap-5 md:overflow-visible md:px-0">
        {samples?.length
          ? samples.map((p, i) => {
              const on = playing === p._id;
              return (
                <li key={p._id} className={`relative shrink-0 snap-center hover:z-10 focus-within:z-10 ${on ? "z-10" : ""}`}>
                  <button
                    type="button"
                    onClick={() => toggle(p._id, p.sample.audioUrl)}
                    aria-pressed={on}
                    aria-label={`${on ? "Pause" : "Play"} sample from ${p.name}: ${p.sample.name}${p.sample.artist ? ` by ${p.sample.artist}` : ""}`}
                    className={`group block text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#04201d] ${card} ${fan[i]}`}
                    style={{ width: TILE }}
                  >
                    {p.coverImage && (
                      <Image src={p.coverImage} alt="" fill sizes={`${TILE}px`} className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    )}
                    <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white shadow">
                      <Image src="/images/ll-icon-color.png" alt="" width={20} height={20} className="h-5 w-auto" />
                    </span>
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/85 via-black/60 to-transparent px-4 pb-4 pt-10 text-white">
                      <span className="min-w-0">
                        <span className="block text-xl font-medium leading-tight tracking-[-0.03em]">{p.name}</span>
                        <span className="mt-0.5 block truncate text-xs text-white/70">
                          {on ? `${p.sample.name}${p.sample.artist ? ` · ${p.sample.artist}` : ""}` : p.category}
                        </span>
                      </span>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#4ECDC4] text-[#04201d] transition-transform group-hover:scale-110">
                        {on ? <Pause className="h-4 w-4" fill="currentColor" aria-hidden /> : <Play className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden />}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })
          : tiles.map((tile, i) => (
              <li key={tile.label} className="shrink-0 snap-center">
                <div className={`${card} ${fan[i]}`} style={{ width: TILE }}>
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
    </>
  );
};
