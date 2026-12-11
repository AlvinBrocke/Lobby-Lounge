import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const Hero = () => (
  <section className="relative isolate pt-28 pb-8 md:pt-32 md:pb-12">
    {/* Teal bloom behind the tablet, so the image's navy backdrop melts into the page. */}
    <div
      aria-hidden
      className="pointer-events-none absolute -right-[15%] -top-[5%] -z-10 h-[820px] w-[820px] rounded-full opacity-40 blur-3xl"
      style={{ background: "radial-gradient(closest-side, #2CB5B0, #151F6C 60%, transparent)" }}
    />

    <div className="ll-container grid max-w-[1320px] items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-4">
      <div className="relative z-10">
        <h1 className="ll-h1 ll-rise">
          Music for your <span className="text-ll-teal-ink">business</span>
        </h1>

        <p className="ll-lead ll-rise mt-7 md:text-xl" style={{ "--d": ".12s" } as React.CSSProperties}>
          Licensed, curated background music for hotels, cafés, restaurants and retail. Set the atmosphere from any browser.
        </p>

        <div className="ll-rise mt-10 flex flex-wrap items-center gap-3" style={{ "--d": ".22s" } as React.CSSProperties}>
          <Link href="/signup" className="ll-btn ll-btn-primary">
            Start free trial <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <a href="#how-it-works" className="ll-btn ll-btn-secondary">
            See how it works
          </a>
        </div>
      </div>

      <div className="ll-rise relative" style={{ "--d": ".1s" } as React.CSSProperties}>
        <div data-ll-parallax>
          <Image
            src="/images/Playlist On Tablet mockup(3).jpg"
            alt="The Lobby & Lounge playlist library open on a tablet: Day-Time, Happy Hour, Evening Rush, Late-Night and Weekly Rotation"
            width={1332}
            height={1024}
            sizes="(min-width: 1024px) 600px, 100vw"
            className="ll-fade-round h-auto w-full lg:scale-[1.15]"
            priority
          />
        </div>
      </div>
    </div>
  </section>
);
