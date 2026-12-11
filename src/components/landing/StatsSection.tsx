import React from "react";
import { LandingVideo } from "@/components/landing/LandingVideo";

export const StatsSection = () => (
  <section id="results" className="scroll-mt-20 bg-ll-paper-2 py-24 md:py-36">
    <div className="ll-container max-w-[1320px]">
      <div className="grid items-end gap-6 md:grid-cols-[auto_1fr] md:gap-14" data-ll-reveal>
        {/* MRC Data × Soundtrack Your Brand, B2B study, 2021 (n=1,001) */}
        <p className="text-[120px] font-semibold leading-[0.85] tracking-[-0.07em] tabular-nums text-ll-teal-ink md:text-[220px]">
          71%
        </p>
        <div className="pb-3">
          <p className="max-w-xl text-2xl font-medium leading-snug md:text-3xl">
            of businesses say the right music positively impacts what their customers buy.
          </p>
          <p className="mt-3 text-sm text-ll-text-2">Source: MRC Data × Soundtrack Your Brand, B2B study, 2021</p>
        </div>
      </div>

      <div className="mt-20 grid items-center gap-10 border-t border-ll-line pt-16 md:mt-28 md:grid-cols-[1fr_1.15fr] md:gap-16">
        <div data-ll-reveal>
          <h2 className="ll-h2">The right music pays for itself.</h2>
          <p className="ll-lead mt-6">
            Music shapes the mood in the room, how long guests stay and what they buy. Lobby &amp; Lounge lets you set that atmosphere on purpose.
          </p>
        </div>
        <div data-ll-reveal>
          <LandingVideo
            src="/videos/landing/tempo.mp4"
            poster="/videos/landing/tempo.jpg"
            label="Animation: slower music keeps diners at the table longer and ordering more rounds"
            className="ring-1 ring-ll-line"
          />
        </div>
      </div>
    </div>
  </section>
);
