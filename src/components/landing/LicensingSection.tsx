import React from "react";
import { Building2, Disc3, FileMusic, RefreshCw, ShieldCheck } from "lucide-react";

const rows = [
  {
    title: "Fully licensed",
    desc: "Every track is cleared for commercial use. No royalty collectors, no copyright strikes, no surprise invoices.",
    icon: ShieldCheck,
  },
  {
    title: "Curated weekly",
    desc: "Curated playlists get new tracks every week, so regulars and staff never hear the same rotation on repeat.",
    icon: RefreshCw,
  },
  {
    title: "Sound recording, covered",
    desc: "The license for the recorded track itself is included in the L&L Basic Plan.",
    icon: Disc3,
  },
  {
    title: "Publishing, covered",
    desc: "The license for the song's composition and lyrics is included too, pre-cleared with independent artists and labels.",
    icon: FileMusic,
  },
  {
    title: "Public performance, the one left",
    desc: "Handled separately with U.S. PROs: ASCAP, BMI, SESAC & GMR.",
    icon: Building2,
  },
];

// Numbered rows: index on the left, copy in the middle, a line icon on the right.
export const LicensingSection = () => (
  <section id="licensing" className="scroll-mt-20 py-24 md:py-36">
    <div className="ll-container max-w-[1000px]">
      <div className="md:grid md:grid-cols-[180px_1fr]" data-ll-reveal>
        <p className="ll-eyebrow md:pt-4">Licensing</p>
        <div>
          <h2 className="ll-h2 mt-5 md:mt-0">Two rights on us. Handle the one left.</h2>
          <p className="ll-lead mt-6">
            Excellent music for every space, cleared for business use so you can focus on running your venue.
          </p>
        </div>
      </div>

      <ol className="mt-14 border-t border-ll-line md:mt-20">
        {rows.map(({ title, desc, icon: Icon }, i) => (
          <li
            key={title}
            data-ll-reveal
            className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-ll-line py-9 md:grid-cols-[180px_1fr_auto]"
          >
            <span className="ll-eyebrow col-span-2 mb-3 md:col-span-1 md:mb-0 md:pt-1.5">0{i + 1}</span>
            <div className="max-w-md">
              <h3 className="ll-h3">{title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ll-text-2">{desc}</p>
            </div>
            <Icon className="h-9 w-9 text-ll-teal-ink" strokeWidth={1.25} aria-hidden />
          </li>
        ))}
      </ol>
    </div>
  </section>
);
