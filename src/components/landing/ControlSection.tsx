import React from "react";
import { LandingVideo } from "@/components/landing/LandingVideo";
import { CalendarClock, ListMusic, ListPlus, MonitorSmartphone } from "lucide-react";

const steps = [
  {
    title: "Playlists for every daypart",
    desc: "Lounge & Chill, Dinner Jazz, Morning Boost, Late Night Vibes. Pick one that fits the hour and press play.",
    icon: ListMusic,
  },
  {
    title: "Weekly scheduling",
    desc: "Assign a playlist to any hour of any day. Set it once and it runs every week.",
    icon: CalendarClock,
  },
  {
    title: "Your own playlists",
    desc: "Build sets from the licensed catalogue for the moments that matter: a signature brunch mix, a Friday-night set.",
    icon: ListPlus,
  },
  {
    title: "Web app, any device",
    desc: "Nothing to install. Open it on the laptop behind the bar or the tablet at reception.",
    icon: MonitorSmartphone,
  },
];

// Sticky walkthrough video on one side; each step brightens as it reaches the middle of the screen.
export const ControlSection = () => (
  <section id="how-it-works" className="scroll-mt-20 py-24 md:py-36">
    <div className="ll-container max-w-[1320px]">
      <h2 data-ll-reveal className="ll-h2 max-w-3xl">
        One dashboard, <span className="text-ll-text-2">your whole space</span>
      </h2>

      <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-[1.15fr_1fr] md:gap-16">
        <div className="md:sticky md:top-28 md:self-start">
          <LandingVideo
            src="/videos/landing/dashboard-playlists.mp4"
            poster="/videos/landing/dashboard-playlists.jpg"
            label="Walkthrough of the Lobby & Lounge dashboard: daytime sets, evening playlists, genres and the weekly schedule"
            className="ring-1 ring-ll-line"
          />
        </div>

        <ol className="grid gap-4 md:gap-6 md:pb-[12vh]">
          {steps.map(({ title, desc, icon: Icon }) => (
            <li key={title} data-ll-step className="ll-glass rounded-2xl p-6 md:p-8">
              <Icon className="h-6 w-6 text-ll-teal-ink" strokeWidth={1.75} aria-hidden />
              <h3 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-base leading-relaxed text-ll-text-2">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);
