import type React from "react";
import type { Metadata } from "next";
import { Navigation } from "@/components/landing/Navigation";
import { Footer } from "@/components/landing/Footer";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  // Resolves relative Open Graph image paths (blog covers) to absolute URLs.
  metadataBase: new URL(SITE_URL),
  title: { template: "%s · Lobby & Lounge", default: "Lobby & Lounge" },
};

/*
 * Public shell for /blog and /help: the landing page's dark theme, Navigation
 * (fixed, 68px tall) and Footer, with the hero's teal glow behind the page header.
 * Neither route is listed in src/proxy.ts, so they're readable signed out.
 */
export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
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
