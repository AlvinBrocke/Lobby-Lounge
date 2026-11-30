import { ConvexError } from "convex/values";

/**
 * Partner API plumbing: bearer tokens and JSON responses. Tokens are generated
 * and hashed in actions only — `crypto.getRandomValues` in queries/mutations is
 * seeded for determinism, so it isn't safe for secrets.
 */

/** 90 days: longer than TMM's 1-hour migration link, short enough to age out. */
export const TOKEN_TTL_MS = 90 * 24 * 60 * 60 * 1000;

/** Who the activity log names for changes made through the partner API. */
export const TMM_ACTOR = { id: "integration:tunemymusic", name: "TuneMyMusic" };

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function newToken(): string {
  return `ll_${base64url(crypto.getRandomValues(new Uint8Array(32)))}`;
}

export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The token from an `Authorization: Bearer ll_…` header, or null. */
export function bearerToken(request: Request): string | null {
  const match = /^Bearer\s+(ll_[A-Za-z0-9_-]{20,})$/.exec(request.headers.get("authorization") ?? "");
  return match ? match[1] : null;
}

/**
 * An expected failure. A ConvexError's `data` survives the trip from a
 * mutation back to the HTTP action that ran it, so `errorResponse` can turn it
 * into `{ error: { code, message } }` with the right status.
 */
export function apiError(status: number, code: string, message: string): ConvexError<ApiErrorData> {
  return new ConvexError({ status, code, message });
}

type ApiErrorData = { status: number; code: string; message: string };

/**
 * Any origin may call the API: auth is a bearer key the caller must already
 * hold, never a cookie, so a foreign page gains nothing. This is what lets the
 * Swagger UI at /developers "Try it out" from the browser.
 */
export const CORS_HEADERS = { "Access-Control-Allow-Origin": "*" };

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

/** Answer to a browser's CORS preflight (sent before any request carrying `Authorization`). */
export function preflight(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      ...CORS_HEADERS,
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export function errorResponse(err: unknown): Response {
  if (err instanceof ConvexError && typeof err.data === "object" && err.data !== null && "code" in err.data) {
    const { status, code, message } = err.data as ApiErrorData;
    return json({ error: { code, message } }, status);
  }
  console.error("partner API error", err);
  return json({ error: { code: "internal_error", message: "Something went wrong" } }, 500);
}
