import type React from "react";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

/**
 * Shell for every public page other than the landing page itself (Blog, Help,
 * legal): the landing's dark theme, Navigation (fixed, 68px tall) and Footer, with
 * the hero's teal glow behind the page header.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="ll-dark relative isolate min-h-[100dvh] overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px]"
        style={{ background: "radial-gradient(60% 70% at 50% 0%, rgba(44,181,176,.22), rgba(0,56,141,.12) 45%, transparent 75%)" }}
      />
      <Navigation />
      <main style={{ paddingTop: 68 }}>{children}</main>
      <Footer />
    </div>
  );
}
