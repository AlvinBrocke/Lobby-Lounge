"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useQuery } from "convex/react";
import { Pause, Play } from "lucide-react";
import { api } from "@convex/_generated/api";
import { EqBars } from "@/components/player/EqBars";

const card = "relative aspect-square w-full overflow-hidden rounded-[20px] shadow-[0_30px_60px_-20px_rgba(4,32,29,.55)]";
// Phones: a swipeable row of fixed-width cards. Desktop: a 2x2 grid, second column dropped for rhythm.
const cell = "w-[240px] shrink-0 snap-center md:w-auto md:even:translate-y-10";

// Four curated playlists a signed-out visitor can try: tap a cover to hear one track.
export const SamplePlaylists = () => {
  const samples = useQuery(api.playlists.landingSamples);
  const audio = useRef<HTMLAudioElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [progress, setProgress] = useState(0); // 0–1 through the playing sample
  const [cardsInView, setCardsInView] = useState(true);

  // Music keeps playing when the cards scroll away; a floating bar then offers pause.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCardsInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const current = samples?.find((p) => p._id === playing);

  const toggle = (id: string, src: string) => {
    const a = audio.current;
    if (!a) return;
    if (playing === id) return a.pause();
    setProgress(0);
    a.src = src; // one shared element, so starting a card stops the previous one
    a.play().then(() => setPlaying(id), () => setPlaying(null));
  };

  return (
    <>
      {current && !cardsInView && (
        <div className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-sm items-center gap-3 rounded-full bg-[#04201d] py-2 pl-5 pr-2 text-white ring-1 ring-white/15 shadow-[0_20px_40px_-12px_rgba(4,32,29,.6)]">
          <EqBars className="h-3.5 shrink-0" />
          <p className="min-w-0 flex-1 truncate text-sm">
            <span className="font-medium">{current.sample.name}</span>
            <span className="text-white/60"> · {current.name}</span>
          </p>
          <button
            type="button"
            onClick={() => audio.current?.pause()}
            aria-label={`Pause sample from ${current.name}`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#4ECDC4] text-[#04201d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Pause className="h-4 w-4" fill="currentColor" aria-hidden />
          </button>
        </div>
      )}
      <audio ref={audio} preload="none" onPause={() => setPlaying(null)} onEnded={() => setPlaying(null)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || Infinity))}
      />
      <ul ref={list} aria-busy={samples === undefined} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-12 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-10">
        {samples === undefined
          ? [0, 1, 2, 3].map((i) => (
              <li key={i} className={cell}>
                <div className={`${card} animate-pulse bg-[#04201d]/15 shadow-none`} />
              </li>
            ))
          : samples.map((p) => {
              const on = playing === p._id;
              return (
                <li key={p._id} className={cell}>
                  <button
                    type="button"
                    onClick={() => toggle(p._id, p.sample.audioUrl)}
                    aria-pressed={on}
                    aria-label={`${on ? "Pause" : "Play"} sample from ${p.name}: ${p.sample.name}${p.sample.artist ? ` by ${p.sample.artist}` : ""}`}
                    className={`group block text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#04201d] ${card}`}
                  >
                    {p.coverImage && (
                      <Image src={p.coverImage} alt="" fill sizes="(min-width: 768px) 300px, 240px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    )}
                    <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white shadow">
                      <Image src="/images/ll-icon-color.png" alt="" width={20} height={20} className="h-5 w-auto" />
                    </span>
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/85 via-black/60 to-transparent px-4 pb-4 pt-10 text-white">
                      <span className="min-w-0">
                        <span className="block text-xl font-medium leading-tight tracking-[-0.03em]">{p.name}</span>
                        <span className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-white/70">
                          {on && <EqBars className="h-3.5 shrink-0" />}
                          {on ? `${p.sample.name}${p.sample.artist ? ` · ${p.sample.artist}` : ""}` : p.category}
                        </span>
                      </span>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#4ECDC4] text-[#04201d] transition-transform group-hover:scale-110">
                        {on ? <Pause className="h-4 w-4" fill="currentColor" aria-hidden /> : <Play className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden />}
                      </span>
                    </span>
                    {on && (
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
                        <span className="block h-full bg-[#4ECDC4] transition-[width] duration-300 ease-linear" style={{ width: `${progress * 100}%` }} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
      </ul>
    </>
  );
};
