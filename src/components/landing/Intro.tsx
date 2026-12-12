import React from "react";
import Image from "next/image";

const STATEMENT =
  "Lobby & Lounge is licensed background music for hospitality: 1,000+ tracks, curated playlists for every part of the day and a weekly schedule, all in your browser.";

// Words are split on the server; LandingMotion lights them up as you scroll.
export const Intro = () => (
  <section className="py-28 md:py-40">
    <div className="ll-container max-w-[1100px]">
      <Image src="/images/ll-icon-white.png" alt="" width={48} height={48} className="h-12 w-auto opacity-90" />
      <p data-ll-scrub aria-label={STATEMENT} className="mt-10 text-[clamp(28px,3.6vw,48px)] font-normal leading-[1.15] tracking-[-0.035em]">
        {STATEMENT.split(" ").map((word, i) => (
          <span key={`${word}-${i}`} aria-hidden className="ll-word">
            {word}{" "}
          </span>
        ))}
      </p>
    </div>
  </section>
);
