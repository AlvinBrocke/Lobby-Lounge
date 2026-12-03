import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import specSource from "../docs/tmm-openapi.yaml?raw";
import { OPENAPI_YAML } from "./lib/openapiSpec";
import { specForSite } from "./openapi";
import schema from "./schema";

describe("partner API docs", () => {
  it("serves the current spec (run `pnpm openapi` if this fails)", () => {
    expect(OPENAPI_YAML).toBe(specSource);
  });

  it("lists this deployment as the only server", () => {
    const spec = specForSite("https://example.convex.site/");
    expect(spec).toContain("servers:\n  - url: https://example.convex.site/tmm/v1\n    description: This deployment\nsecurity:");
    expect(spec).not.toContain("{deployment}");
    expect(specForSite(undefined)).toBe(OPENAPI_YAML);
  });

  it("serves the page and the spec without a key", async () => {
    const t = convexTest(schema, import.meta.glob("./**/*.ts"));
    const page = await t.fetch("/tmm/v1/docs");
    expect(page.status).toBe(200);
    expect(await page.text()).toContain('url: "openapi.yaml"');
    const spec = await t.fetch("/tmm/v1/openapi.yaml");
    expect(spec.status).toBe(200);
    expect(await spec.text()).toContain("openapi: 3.0.3");
  });
});
