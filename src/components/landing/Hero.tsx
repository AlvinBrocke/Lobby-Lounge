import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BusinessTypes } from "@/components/landing/BusinessTypes";
import { LandingVideo } from "@/components/landing/LandingVideo";

const delay = (d: string) => ({ "--d": d }) as React.CSSProperties;

export const Hero = () => (
  <section className="relative isolate overflow-x-clip pt-32 md:pt-40">
    {/* Atmosphere: teal glow, thin rings and the brand soundwave behind the headline. */}
    <div aria-hidden className="ll-rings pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px]" />
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-[-260px] -z-10 h-[1000px] w-[1200px] -translate-x-1/2 rounded-full opacity-60"
      style={{ background: "radial-gradient(closest-side, rgba(44,181,176,.55), rgba(21,31,108,.35) 55%, transparent)" }}
    />
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[150px] -z-10 flex justify-center opacity-30 mix-blend-screen md:top-[110px]">
      <div data-ll-parallax className="w-[1400px] max-w-none shrink-0">
        <Image src="/images/LL soundwave3.png" alt="" width={1400} height={607} sizes="1400px" priority className="h-auto w-full" />
      </div>
    </div>
    {/* Soft dark scrim keeps the copy legible over the wave. */}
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
          Start free trial
        </Link>
        <a href="#how-it-works" className="ll-btn ll-btn-secondary ll-btn-lg">
          See how it works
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
