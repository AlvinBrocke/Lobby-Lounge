"use client";

import Script from "next/script";

// Pinned so a Swagger UI release can't change the page under us.
const SWAGGER = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14";

/** Swagger UI for the partner API, loaded from a CDN rather than bundled (it's ~1 MB). */
export function SwaggerUI({ specUrl }: { specUrl: string }) {
  return (
    <>
      <link rel="stylesheet" href={`${SWAGGER}/swagger-ui.css`} precedence="default" />
      <Script
        src={`${SWAGGER}/swagger-ui-bundle.js`}
        strategy="afterInteractive"
        // onReady, not onLoad: it also runs when the page is revisited client-side.
        onReady={() => {
          (window as unknown as { SwaggerUIBundle: (o: object) => void }).SwaggerUIBundle({
            url: specUrl,
            dom_id: "#swagger-ui",
            deepLinking: true,
            // Keys are secrets: never keep one in localStorage between visits.
            persistAuthorization: false,
          });
        }}
      />
      <div id="swagger-ui" className="ll-swagger" />
    </>
  );
}
