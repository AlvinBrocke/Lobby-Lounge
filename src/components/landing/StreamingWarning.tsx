import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingVideo } from "@/components/landing/LandingVideo";

export const StreamingWarning = () => (
  <section id="streaming-warning" className="scroll-mt-20 bg-ll-paper-2 py-24 md:py-36">
    <div className="ll-container max-w-[1320px]">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div data-ll-reveal>
          <p className="ll-eyebrow">Personal vs business use</p>
          <h2 className="ll-h2 mt-5">Personal playlists can mean hefty fines</h2>
          <p className="ll-lead mt-6">
            Playing a non-commercial streaming service in your venue infringes musicians&apos; rights under U.S. copyright law.
          </p>
        </div>
        <div data-ll-reveal>
          <LandingVideo
            src="/videos/landing/personal-account.mp4"
            poster="/videos/landing/personal-account.jpg"
            label="Animation: you wouldn't open a cinema on your personal Netflix account"
          />
        </div>
      </div>

      <div data-ll-reveal className="mt-16 flex flex-col gap-8 border-t border-ll-line pt-10 md:flex-row md:items-end md:justify-between">
        <p className="max-w-3xl text-2xl leading-snug tracking-[-0.03em] md:text-3xl">
          Streaming from YouTube, Spotify or Apple Music infringes on the{" "}
          <span className="text-ll-teal-ink">sound recording, publishing and performing rights</span> of musicians.
        </p>
        <Link href="/signup" className="ll-btn ll-btn-primary shrink-0">
          <span className="ll-roll"><span>Start free trial</span></span> <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  </section>
);
