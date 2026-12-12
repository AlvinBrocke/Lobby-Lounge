import React from "react";
import { LandingVideo } from "@/components/landing/LandingVideo";

// Both figures: MRC Data × Soundtrack Your Brand, B2B study, 2021 (n=1,001)
const stats = [
  { value: "56%", text: "of business owners don't know a personal Spotify or Apple Music subscription isn't licensed for commercial use." },
  { value: "71%", text: "of businesses say the right music positively impacts what their customers buy." },
];

export const StatsSection = () => (
  <section id="results" className="scroll-mt-20 py-24 md:py-36">
    <div className="ll-container max-w-[1320px]">
      <div className="grid gap-4 md:grid-cols-2">
        {stats.map((s) => (
          <article key={s.value} data-ll-reveal className="ll-card p-8 md:p-12">
            <p data-ll-count className="text-[96px] font-light leading-none tracking-[-0.06em] tabular-nums text-ll-teal-ink md:text-[150px]">
              {s.value}
            </p>
            <p className="mt-8 max-w-md text-xl leading-snug tracking-tight md:text-2xl">{s.text}</p>
          </article>
        ))}
      </div>
      <p className="ll-eyebrow mt-6 normal-case tracking-normal" data-ll-reveal>
        Source: MRC Data × Soundtrack Your Brand, B2B study, 2021
      </p>

      <div className="mt-20 grid items-center gap-10 md:mt-28 md:grid-cols-[1fr_1.15fr] md:gap-16">
        <div data-ll-reveal>
          <p className="ll-eyebrow">The results</p>
          <h2 className="ll-h2 mt-5">The right music pays for itself</h2>
          <p className="ll-lead mt-6">
            Music shapes the mood in the room, how long guests stay and what they buy. Lobby &amp; Lounge lets you set that atmosphere on purpose.
          </p>
        </div>
        <div data-ll-reveal>
          <LandingVideo
            src="/videos/landing/tempo.mp4"
            poster="/videos/landing/tempo.jpg"
            label="Animation: slower music keeps diners at the table longer and ordering more rounds"
          />
        </div>
      </div>
    </div>
  </section>
);
