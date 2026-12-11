import React from "react";
import { ArrowUpRight, Check } from "lucide-react";

const features = [
  {
    title: "Fully licensed",
    desc: "Every track is cleared for commercial use. No royalty collectors, no copyright strikes, no surprise invoices.",
  },
  {
    title: "Curated weekly",
    desc: "Curated playlists get new tracks every week, so regulars and staff never hear the same rotation on repeat.",
  },
];

const covered = [
  { name: "Sound recording", note: "The recorded track itself" },
  { name: "Publishing", note: "The song's composition & lyrics" },
];

export const LicensingSection = () => (
  <section id="licensing" className="scroll-mt-20 py-24 md:py-36">
    <div className="ll-container max-w-[1320px]">
      <h2 data-ll-reveal className="ll-h2 max-w-3xl">Excellent music for every space</h2>

      <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-12">
        {/* Stat: MRC Data × Soundtrack Your Brand, B2B study, 2021 */}
        <article
          data-ll-reveal
          className="relative overflow-hidden rounded-3xl p-8 md:col-span-7 md:row-span-2 md:p-12"
          style={{ background: "linear-gradient(150deg, #151F6C 0%, #0E3A5A 55%, #136B6A 100%)" }}
        >
          <p className="text-[96px] font-semibold leading-none tracking-[-0.06em] tabular-nums md:text-[168px]">56%</p>
          <p className="mt-6 max-w-md text-xl font-medium leading-snug text-white md:text-2xl">
            of business owners don&apos;t know a personal Spotify or Apple Music subscription isn&apos;t licensed for commercial use.
          </p>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/75">
            Every track in Lobby &amp; Lounge is, so you can stop worrying about licensing and start building your brand sound.
          </p>
          <p className="mt-8 text-sm text-white/60">Source: MRC Data × Soundtrack Your Brand, B2B study, 2021</p>
        </article>

        {features.map((f) => (
          <article key={f.title} data-ll-reveal className="ll-glass rounded-3xl p-8 md:col-span-5">
            <h3 className="text-2xl font-semibold tracking-tight">{f.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-ll-text-2">{f.desc}</p>
          </article>
        ))}

        <article data-ll-reveal className="ll-glass rounded-3xl p-8 md:col-span-7 md:p-10">
          <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">Two rights on us. Handle the one left.</h3>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-ll-text-2">
            The L&amp;L Basic Plan covers pre-cleared sound recording and publishing licenses with independent artists and labels.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {covered.map(({ name, note }) => (
              <li key={name} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ll-teal-ink text-[#04201d]">
                  <Check className="h-4 w-4" strokeWidth={2.5} aria-label="Covered" />
                </span>
                <div>
                  <p className="font-semibold">{name}</p>
                  <p className="text-sm text-ll-text-2">{note}</p>
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article data-ll-reveal className="flex flex-col rounded-3xl bg-ll-teal-ink p-8 text-[#04201d] md:col-span-5 md:p-10">
          <ArrowUpRight className="h-7 w-7" aria-label="Handled separately" />
          <h3 className="mt-auto pt-10 text-2xl font-semibold tracking-tight md:text-3xl">Public performance</h3>
          <p className="mt-3 text-base leading-relaxed">
            Handled separately with U.S. PROs: ASCAP, BMI, SESAC &amp; GMR.
          </p>
        </article>
      </div>
    </div>
  </section>
);
