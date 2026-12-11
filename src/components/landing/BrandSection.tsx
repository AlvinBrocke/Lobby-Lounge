import React from "react";
import Image from "next/image";
import { LandingVideo } from "@/components/landing/LandingVideo";

const points = [
  "Employees playing private music might hurt your brand.",
  "LLCs separate personal and business affairs. Do the same with playlists: press play on track lists that reflect your business.",
  "You wouldn't let the business next door use your logo, colour palette or interior design. Your sound deserves the same.",
];

export const BrandSection = () => (
  <section id="your-sound" className="scroll-mt-20 py-24 md:py-36">
    <div className="ll-container max-w-[1320px]">
      <div data-ll-reveal>
        <p className="ll-eyebrow">Your sound</p>
        <h2 className="ll-h2 mt-5 max-w-4xl">Leave guests wondering why your venue sounds so great</h2>
      </div>

      <div className="mt-16 grid items-center gap-10 md:mt-24 md:grid-cols-[0.9fr_1fr] md:gap-16">
        <div data-ll-reveal>
          <Image
            src="/images/landing/sound-meets-brand.jpg"
            alt="Sound Meets Brand: a café owner choosing licensed music on a laptop"
            width={1080}
            height={1080}
            sizes="(min-width: 768px) 560px, 100vw"
            className="aspect-square h-auto w-full rounded-[20px] object-cover"
          />
        </div>

        <div data-ll-reveal>
          <h3 className="text-3xl leading-tight tracking-[-0.03em] md:text-4xl">
            Personal streaming doesn&apos;t only attract fines. It hurts your brand.
          </h3>
          <ul className="mt-8 grid gap-6">
            {points.map((p) => (
              <li key={p} className="border-l-2 border-ll-teal-ink pl-5 text-lg leading-relaxed text-ll-text-2">
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-ll-reveal className="ll-card mt-20 grid items-center gap-8 p-6 md:mt-28 md:grid-cols-[1.2fr_1fr] md:gap-12 md:p-10">
        <figure>
          <LandingVideo
            src="/videos/landing/artist-pay.mp4"
            poster="/videos/landing/artist-pay.jpg"
            label="Animation: how many streams it takes to buy an independent artist one $5 coffee"
          />
          <figcaption className="mt-4 text-sm leading-relaxed text-ll-text-2">
            Streaming indie artists in your venue is a vote for local music &amp; culture (CSR).
          </figcaption>
        </figure>
        <div>
          <h3 className="text-3xl leading-tight tracking-[-0.03em] md:text-4xl">
            Reward musicians for their contributions to your space.
          </h3>
          <p className="mt-5 text-lg leading-relaxed text-ll-text-2">
            We work with independent artists &amp; labels whose catalogues reflect your local culture and keep staff &amp; guests engaged.
          </p>
        </div>
      </div>
    </div>
  </section>
);
