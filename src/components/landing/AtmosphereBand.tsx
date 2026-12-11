import React from "react";
import Image from "next/image";
import Link from "next/link";

// Full-bleed band with a centred headline and a wide pill, over the glowing brand soundwave.
export const AtmosphereBand = () => (
  <section className="relative isolate overflow-hidden py-32 md:py-48">
    <div
      aria-hidden
      className="absolute inset-0 -z-20"
      style={{ background: "radial-gradient(ellipse 70% 80% at 50% 100%, #13706c 0%, #0f2a4a 45%, #0D0D0D 80%)" }}
    />
    <div aria-hidden className="absolute inset-x-0 bottom-[-8%] -z-10 flex justify-center opacity-70 mix-blend-screen">
      <Image src="/images/LL soundwave3.png" alt="" width={1800} height={780} sizes="1800px" className="h-auto w-[1800px] max-w-none" />
    </div>
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-[var(--ll-paper)] to-transparent" />

    <div className="ll-container text-center" data-ll-reveal>
      <h2 className="ll-h2 mx-auto max-w-3xl">Set the perfect atmosphere in minutes</h2>
      <Link href="/signup" className="ll-btn ll-btn-ink ll-btn-lg mt-12 w-full max-w-[340px]">
        Start free trial
      </Link>
    </div>
  </section>
);
