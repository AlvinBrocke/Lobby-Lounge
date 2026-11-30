import { readFile } from "node:fs/promises";
import path from "node:path";

// Read once at build time: docs/tmm-openapi.yaml stays the single source.
export const dynamic = "force-static";

/**
 * The partner API spec for the Swagger UI at /developers, with this
 * deployment's Convex site URL added as the first (default) server so
 * "Try it out" calls the right backend.
 */
export async function GET() {
  let spec = await readFile(path.join(process.cwd(), "docs/tmm-openapi.yaml"), "utf8");
  const site = process.env.NEXT_PUBLIC_CONVEX_SITE_URL?.replace(/\/$/, "");
  if (site) {
    spec = spec.replace(/^servers:\n/m, `servers:\n  - url: ${site}/tmm/v1\n    description: This deployment\n`);
  }
  return new Response(spec, { headers: { "Content-Type": "application/yaml; charset=utf-8" } });
}
