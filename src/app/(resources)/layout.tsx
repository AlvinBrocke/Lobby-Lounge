import type React from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/landing/SiteShell";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  // Resolves relative Open Graph image paths (blog covers) to absolute URLs.
  metadataBase: new URL(SITE_URL),
  title: { template: "%s · Lobby & Lounge", default: "Lobby & Lounge" },
};

/*
 * Public shell for /blog and /help (SiteShell: the landing page's dark theme).
 * Neither route is listed in src/proxy.ts, so they're readable signed out.
 */
export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
