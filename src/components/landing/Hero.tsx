import React from "react";
import Link from "next/link";
import { HeroCanvas } from "@/components/landing/HeroCanvas";
import { BusinessTypes } from "@/components/landing/BusinessTypes";
import { LandingVideo } from "@/components/landing/LandingVideo";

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
        Music for your business,
        <br className="hidden sm:block" /> licensed and curated
      </h1>

      <p className="ll-lead ll-rise mx-auto mt-7 md:text-lg" style={delay(".12s")}>
        Background music for hotels, cafés, restaurants and retail. Set the atmosphere from any browser.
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

    {/* Product preview overlapping the hero's bottom edge, as a real walkthrough rather than a mock. */}
    <div className="ll-rise ll-container relative mt-14 max-w-[1180px] md:mt-20" style={delay(".4s")}>
      <div className="rounded-[22px] bg-white/[.06] p-1.5 shadow-[0_40px_120px_-40px_rgba(44,181,176,.45)] md:p-2">
        <LandingVideo
          src="/videos/landing/dashboard-playlists.mp4"
          poster="/videos/landing/dashboard-playlists.jpg"
          label="Walkthrough of the Lobby & Lounge dashboard: daytime sets, evening playlists, genres and the weekly schedule"
        />
      </div>
    </div>
  </section>
);
