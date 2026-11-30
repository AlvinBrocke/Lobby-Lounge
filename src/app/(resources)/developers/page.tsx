import type { Metadata } from "next";
import { PageHeader } from "@/components/resources/PageHeader";
import { SwaggerUI } from "@/components/developers/SwaggerUI";

export const metadata: Metadata = {
  title: "Partner API",
  description: "Reference for the Lobby & Lounge partner API used by TuneMyMusic to import playlists and favourites.",
};

/** Public, interactive reference for the partner API (spec: docs/tmm-openapi.yaml). */
export default function DevelopersPage() {
  return (
    <div style={{ width: "100%", maxWidth: 1240, margin: "0 auto", padding: "72px 32px 96px" }}>
      <PageHeader eyebrow="Lobby & Lounge Music · Developers" title="Partner API">
        Import playlists and favourites into a Lobby & Lounge venue. Every request needs a venue API key, which the
        venue owner or an admin creates under Settings → Integrations. To try a call, click <b>Authorize</b>, paste the
        key, then open an endpoint and choose <b>Try it out</b>. Calls change that venue&apos;s real data.
      </PageHeader>
      {/* Swagger UI draws its own light theme; keep it on a white card. */}
      <div style={{ background: "#fff", borderRadius: 12, padding: "8px 0", overflowX: "auto" }}>
        <SwaggerUI specUrl="/developers/tmm-openapi.yaml" />
      </div>
    </div>
  );
}
