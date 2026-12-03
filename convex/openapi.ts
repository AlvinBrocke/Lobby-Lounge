import { httpAction } from "./_generated/server";
import { OPENAPI_YAML } from "./lib/openapiSpec";

/**
 * Public, interactive docs for the partner API: `<CONVEX_SITE_URL>/tmm/v1/docs`
 * (Swagger UI) and `/tmm/v1/openapi.yaml` (the raw spec). Both are public, like
 * the spec we send TMM; every API call still needs a venue key.
 */

// Pinned so a Swagger UI release can't change the page under us.
const SWAGGER = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14";

/**
 * The spec with this deployment as its only server, so "Try it out" calls the backend
 * serving the page. The file's other servers (staging, the `{deployment}` template) are for
 * people importing it into Postman, not for a live page.
 */
export function specForSite(site: string | undefined): string {
  if (!site) return OPENAPI_YAML;
  return OPENAPI_YAML.replace(
    /^servers:\n(?:[ \t].*\n)*/m, // the block: `servers:` plus its indented lines
    `servers:\n  - url: ${site.replace(/\/$/, "")}/tmm/v1\n    description: This deployment\n`,
  );
}

export const specHttp = httpAction(async () =>
  new Response(specForSite(process.env.CONVEX_SITE_URL), {
    headers: { "Content-Type": "application/yaml; charset=utf-8", "Access-Control-Allow-Origin": "*" },
  }),
);

const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Lobby Lounge Partner API</title>
  <link rel="stylesheet" href="${SWAGGER}/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="${SWAGGER}/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({
      url: "openapi.yaml", // relative: resolves to /tmm/v1/openapi.yaml on this host
      dom_id: "#swagger-ui",
      deepLinking: true,
      persistAuthorization: false, // keys are secrets: never keep one in localStorage
    });
  </script>
</body>
</html>`;

export const docsHttp = httpAction(async () =>
  new Response(PAGE, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
);
