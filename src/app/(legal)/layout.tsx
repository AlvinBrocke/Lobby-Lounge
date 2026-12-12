import type React from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/landing/SiteShell";

export const metadata: Metadata = {
  title: { template: "%s · Lobby & Lounge", default: "Legal · Lobby & Lounge" },
};

/* Public shell for /privacy, /terms and /cookies (SiteShell: the landing page's dark theme). */
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
