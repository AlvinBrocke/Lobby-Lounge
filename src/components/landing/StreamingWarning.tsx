import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingVideo } from "@/components/landing/LandingVideo";

// Header colours are each service's brand colour, as in the Figma frame.
const services = [
  { name: "Spotify", bar: "#1db954", logo: "/images/landing/logo-spotify.svg", shot: "/images/landing/tos-spotify.png", w: 1828, h: 593 },
  { name: "YouTube", bar: "#ff0000", logo: "/images/landing/logo-youtube.svg", shot: "/images/landing/tos-youtube.png", w: 815, h: 902 },
  { name: "Amazon Music", bar: "#ff9900", logo: "/images/landing/logo-amazon-music.svg", shot: "/images/landing/tos-amazon-music.png", w: 743, h: 888 },
  { name: "Apple Music", bar: "#fa233b", logo: "/images/landing/logo-apple-music.svg", shot: "/images/landing/tos-apple-music.png", w: 1143, h: 916 },
  { name: "Deezer", bar: "#a238ff", logo: null, shot: "/images/landing/tos-deezer.png", w: 1748, h: 908 },
  { name: "Tidal", bar: "#00ffff", logo: "/images/landing/logo-tidal.svg", shot: "/images/landing/tos-tidal.png", w: 1290, h: 715, dark: true },
];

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

      <ul className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {services.map((s) => (
          <li key={s.name} data-ll-reveal className="overflow-hidden rounded-xl bg-white ring-1 ring-ll-line">
            <div
              className={`flex items-center gap-2 px-3 py-2 text-xs ${s.dark ? "text-[#14182B]" : "text-white"}`}
              style={{ background: s.bar }}
            >
              {s.logo ? (
                <img src={s.logo} alt="" width={20} height={20} />
              ) : (
                // The Deezer mark only exists inside its screenshot; crop it out as Figma does.
                <span className="relative block h-5 w-5 overflow-hidden rounded">
                  <img src={s.shot} alt="" className="absolute max-w-none" style={{ width: "3361.54%", height: "1746.15%", left: "-207.69%", top: "-5.77%" }} />
                </span>
              )}
              <span className="truncate font-bold uppercase">{s.name}</span>
            </div>
            <Image
              src={s.shot}
              alt={`Excerpt from the ${s.name} terms of service`}
              width={s.w}
              height={s.h}
              sizes="(min-width: 1024px) 200px, (min-width: 768px) 33vw, 50vw"
              className="h-[120px] w-full object-contain"
            />
          </li>
        ))}
      </ul>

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
