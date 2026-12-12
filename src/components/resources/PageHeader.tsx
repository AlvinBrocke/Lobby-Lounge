import type React from "react";

/** Eyebrow + title + intro, with the landing page's light display heading. */
export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: React.ReactNode;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header style={{ marginBottom: 48, paddingBottom: 32, borderBottom: "1px solid var(--ll-ink-line)" }}>
      <div style={{ fontFamily: "var(--ll-font-body)", fontSize: 14, fontWeight: 500, color: "var(--ll-accent)", margin: "0 0 14px" }}>
        {eyebrow}
      </div>
      <h1 style={{ fontFamily: "var(--ll-font-display)", fontSize: "clamp(40px, 5.5vw, 72px)", fontWeight: 400, lineHeight: 1.02, letterSpacing: "-.045em", color: "var(--ll-on-ink-1)", margin: 0 }}>
        {title}
      </h1>
      {children && (
        <div style={{ fontFamily: "var(--ll-font-body)", fontSize: 15, lineHeight: 1.6, color: "var(--ll-on-ink-3)", margin: "16px 0 0" }}>
          {children}
        </div>
      )}
    </header>
  );
}
