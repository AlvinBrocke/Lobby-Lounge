"use client";

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { HeroCanvas } from "@/components/landing/HeroCanvas";

const FEATURES = [
  "Fully licensed music for commercial use",
  "Curated playlists for every venue type",
  "Schedule the week once and it runs every week",
];

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 15, height: 15, color: "var(--ll-accent)", flexShrink: 0 }}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function NowPlayingChip() {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 13,
        padding: "13px 17px 13px 13px",
        background: "rgba(15,20,25,.72)",
        backdropFilter: "blur(18px)",
        border: "1px solid rgba(255,255,255,.12)",
        borderRadius: 16,
        boxShadow: "0 24px 50px -18px rgba(0,0,0,.6)",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 10,
          background: "var(--ll-grad-product)",
          display: "grid",
          placeItems: "center",
          color: "var(--ll-accent-ink)",
          flexShrink: 0,
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ width: 20, height: 20 }}
        >
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <div
          style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 18 }}
          aria-hidden
        >
          {[
            { h: "40%", delay: "-.2s" },
            { h: "90%", delay: "-.5s" },
            { h: "60%", delay: "-.1s" },
            { h: "100%", delay: "-.7s" },
          ].map((b, i) => (
            <span
              key={i}
              style={{
                width: 3,
                height: b.h,
                background: "var(--ll-accent)",
                borderRadius: 2,
                animation: "ll-eq 1.1s var(--ll-ease) infinite",
                animationDelay: b.delay,
              }}
            />
          ))}
        </div>
        <b
          style={{
            display: "block",
            fontFamily: "var(--ll-font-body)",
            fontWeight: 700,
            fontSize: 13,
            lineHeight: 1.2,
            color: "#fff",
            whiteSpace: "nowrap",
          }}
        >
          Now playing · Lounge &amp; Chill
        </b>
        <span
          style={{
            fontFamily: "var(--ll-font-body)",
            fontWeight: 500,
            fontSize: 11.5,
            lineHeight: 1.2,
            color: "var(--ll-on-ink-3)",
          }}
        >
          Licensed playlist · Lobby &amp; Lounge
        </span>
      </div>
    </div>
  );
}

interface AuthShellProps {
  children: React.ReactNode;
  /** Onboarding's photo grids need more room than the auth forms. */
  wide?: boolean;
}

export function AuthShell({ children, wide = false }: AuthShellProps) {
  return (
    // .ll-dark brings the landing page's tokens (logo swap, buttons); .ll-auth the form roles.
    <div className="ll-auth ll-dark relative flex min-h-[100dvh] overflow-hidden">
      {/* Left brand panel, desktop only: the landing hero's moving 3D surface. */}
      <div className="relative isolate z-10 hidden w-[460px] shrink-0 flex-col justify-between overflow-hidden border-r border-[var(--ll-auth-line-soft)] p-12 lg:flex">
        <div
          aria-hidden
          className="absolute inset-0 -z-20"
          style={{ background: "radial-gradient(ellipse 80% 60% at 50% 60%, rgba(44,181,176,.35), rgba(0,56,141,.25) 50%, transparent 80%)" }}
        />
        <HeroCanvas className="absolute inset-0 -z-20 h-full w-full" />
        <div aria-hidden className="ll-rings absolute inset-0 -z-10 opacity-60" />

        <Link href="/" className="ll-link ll-logo relative block w-fit rounded-md">
          <Image src="/images/ll-logo-white.png" alt="Lobby & Lounge" width={76} height={32} className="h-8 w-auto" priority />
        </Link>

        <div className="relative">
          <p className="ll-eyebrow">Licensed music for hospitality</p>
          <h2 className="ll-h2 mt-5" style={{ fontSize: "clamp(34px, 3.4vw, 46px)" }}>
            Set the perfect atmosphere in minutes
          </h2>
          <ul className="mt-8 flex flex-col gap-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-[14px] text-[var(--ll-auth-text-2)]">
                <CheckIcon />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <NowPlayingChip />
        </div>
      </div>

      {/* Right: form area, with a faint teal glow like the landing sections. */}
      <div
        className="relative z-10 flex flex-1 items-center justify-center overflow-y-auto p-6 pt-24 lg:pt-6"
        style={{ background: "radial-gradient(70% 50% at 100% 0%, rgba(78,205,196,.08), transparent 70%)" }}
      >
        <div className="absolute left-6 top-6 lg:hidden">
          <Link href="/" className="ll-link ll-logo block rounded-md">
            <Image src="/images/ll-logo-white.png" alt="Lobby & Lounge" width={76} height={32} className="h-8 w-auto" priority />
          </Link>
        </div>

        <div className={`w-full ${wide ? "max-w-[600px] py-12" : "max-w-[420px]"}`}>{children}</div>
      </div>
    </div>
  );
}
