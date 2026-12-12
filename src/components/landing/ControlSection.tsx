import React from "react";
import Link from "next/link";
import { CalendarClock, ListMusic, ListPlus, MonitorSmartphone } from "lucide-react";

const steps = [
  {
    title: "Pick a playlist",
    desc: "Lounge & Chill, Dinner Jazz, Morning Boost, Late Night Vibes. Choose one that fits the hour and press play.",
    icon: ListMusic,
  },
  {
    title: "Schedule the week",
    desc: "Assign a playlist to any hour of any day. Set it once and it runs every week.",
    icon: CalendarClock,
  },
  {
    title: "Build your own",
    desc: "Make sets from the licensed catalogue for the moments that matter: a signature brunch mix, a Friday-night set.",
    icon: ListPlus,
  },
  {
    title: "Play on any device",
    desc: "Nothing to install. Open it on the laptop behind the bar or the tablet at reception.",
    icon: MonitorSmartphone,
  },
];

const StepCard = ({ step, n }: { step: (typeof steps)[number]; n: number }) => (
  <div data-ll-reveal className="ll-card flex min-h-[300px] flex-col p-7 md:min-h-[340px] md:p-8">
    <div className="flex items-start justify-between">
      <step.icon className="h-8 w-8 text-ll-teal-ink" strokeWidth={1.25} aria-hidden />
      <span className="ll-eyebrow">Step {n}</span>
    </div>
    <h3 className="ll-h3 mt-auto pt-12">{step.title}</h3>
    <p className="mt-3 text-[15px] leading-relaxed text-ll-text-2">{step.desc}</p>
  </div>
);

// Staggered checkerboard: heading and steps alternate sides as you scroll down.
export const ControlSection = () => (
  <section id="how-it-works" className="scroll-mt-20 py-24 md:py-36">
    <div className="ll-container grid max-w-[1000px] gap-4 md:grid-cols-2">
      <div className="md:pr-10" data-ll-reveal>
        <p className="ll-eyebrow">How it works</p>
        <h2 className="ll-h2 mt-5">One dashboard, your whole space</h2>
      </div>
      <StepCard step={steps[0]} n={1} />
      <StepCard step={steps[1]} n={2} />
      <div data-ll-reveal className="flex items-center md:pl-16">
        <p className="text-lg leading-relaxed text-ll-text-2">
          Pick a curated playlist, build your own, or schedule the whole week, all from one place on any device with a browser.
        </p>
      </div>
      <div aria-hidden className="hidden md:block" />
      <StepCard step={steps[2]} n={3} />
      <StepCard step={steps[3]} n={4} />
      <div data-ll-reveal className="flex items-center md:pl-16">
        <Link href="/signup" className="ll-btn ll-btn-secondary">
          <span className="ll-roll"><span>Start free trial</span></span>
        </Link>
      </div>
    </div>
  </section>
);
