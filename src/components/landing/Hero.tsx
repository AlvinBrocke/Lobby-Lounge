import React from "react";
import Link from "next/link";
import { HeroCanvas } from "@/components/landing/HeroCanvas";
import { BusinessTypes } from "@/components/landing/BusinessTypes";
import Image from "next/image";

const delay = (d: string) => ({ "--d": d }) as React.CSSProperties;

export const Hero = () => (
  <section className="relative isolate overflow-x-clip pt-32 md:pt-40">
    {/* 3D teal/blue surface (WebGL). The gradient under it shows if WebGL is unavailable. */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[880px] md:h-[980px]">
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse 60% 55% at 50% 40%, rgba(44,181,176,.45), rgba(0,56,141,.35) 45%, transparent 75%)" }}
      />
      <HeroCanvas className="absolute inset-0 h-full w-full" />
    </div>
    <div aria-hidden className="ll-rings pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px] opacity-60" />
    {/* Soft dark scrim keeps the copy legible over the 3D surface. */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px]"
      style={{ background: "radial-gradient(ellipse 38% 30% at 50% 50%, rgba(13,13,13,.7), transparent)" }}
    />

    <div className="ll-container text-center">
      <h1 className="ll-h1 ll-rise mx-auto max-w-5xl">
        Music for Small &amp;
        <br className="hidden sm:block" /> Mid-sized Business
      </h1>

      <p className="ll-lead ll-rise mx-auto mt-7 md:text-lg" style={delay(".12s")}>
        Licensed and curated background music for hospitality and retail establishments. Stream real music from real independent artists at a real price.
      </p>

      <div className="ll-rise mt-10 flex flex-wrap items-center justify-center gap-3" style={delay(".22s")}>
        <Link href="/signup" className="ll-btn ll-btn-primary ll-btn-lg">
          <span className="ll-roll"><span>Start free trial</span></span>
        </Link>
        <a href="#how-it-works" className="ll-btn ll-btn-secondary ll-btn-lg">
          <span className="ll-roll"><span>See how it works</span></span>
        </a>
      </div>

      <div className="ll-rise mt-16 md:mt-20" style={delay(".32s")}>
        <BusinessTypes />
      </div>
    </div>

    {/* The real Playlists screen on an iPad, overlapping the hero's bottom edge. The PNG is transparent around the device. */}
    <div className="ll-rise ll-container relative mt-10 max-w-[1320px] md:mt-14" style={delay(".4s")}>
      <Image
        src="/images/landing/app-playlists.png"
        alt="The Lobby & Lounge Playlists screen on an iPad: daytime sets, evening playlists, an up-next queue and the player"
        width={2176}
        height={1630}
        sizes="(min-width: 1320px) 1320px, 100vw"
        priority
        className="h-auto w-full drop-shadow-[0_40px_80px_rgba(44,181,176,.25)]"
      />
    </div>
  </section>
);
