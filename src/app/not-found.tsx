import Link from "next/link";

// Landing-page look: near-black, teal glow, light display type, pill buttons.
export default function NotFound() {
  return (
    <div className="ll-dark relative isolate flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(45% 45% at 50% 45%, rgba(44,181,176,.2), rgba(0,56,141,.1) 50%, transparent 75%)" }}
      />

      <p className="text-[clamp(96px,18vw,180px)] font-light leading-none tracking-[-0.06em] text-ll-teal-ink">404</p>
      <h1 className="mt-6 text-[clamp(32px,4.5vw,52px)] font-normal leading-tight tracking-[-0.04em]">Page not found</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-ll-text-2">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className="ll-btn ll-btn-primary">
          <span className="ll-roll"><span>Back to home</span></span>
        </Link>
        <Link href="/dashboard" className="ll-btn ll-btn-secondary">
          <span className="ll-roll"><span>Go to dashboard</span></span>
        </Link>
      </div>
    </div>
  );
}
