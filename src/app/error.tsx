"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import posthog from "posthog-js";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);

    if (
      process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN &&
      process.env.NEXT_PUBLIC_POSTHOG_HOST
    ) {
      posthog.captureException(error);
    }
  }, [error]);

  // Landing-page look, with a warm glow to mark the error.
  return (
    <div className="ll-dark relative isolate flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(45% 45% at 50% 45%, rgba(255,122,147,.16), rgba(0,56,141,.08) 50%, transparent 75%)" }}
      />

      <AlertTriangle className="h-10 w-10 text-[#FF7A93]" strokeWidth={1.5} aria-hidden />
      <h1 className="mt-6 text-[clamp(32px,4.5vw,52px)] font-normal leading-tight tracking-[-0.04em]">Something went wrong</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-ll-text-2">
        An unexpected error occurred. Try again, and if it keeps happening, come back shortly.
      </p>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="ll-btn ll-btn-primary">
          <span className="ll-roll"><span>Try again</span></span>
        </button>
        <Link href="/dashboard" className="ll-btn ll-btn-secondary">
          <span className="ll-roll"><span>Go to dashboard</span></span>
        </Link>
      </div>
    </div>
  );
}
