import { v } from "convex/values";
import { internalAction, internalMutation, internalQuery, type ActionCtx, type MutationCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { JAMENDO_TRACKS_URL, type JamendoTrack } from "./jamendo";
import {
  type AlbumTarget,
  type TrackTarget,
  creditName,
  isAlbumMatch,
  type IsrcCandidate,
  isTrackMatch,
  normalize,
  pickIsrc,
} from "./lib/codeLookup";
import { decodeEntities } from "./lib/text";

/**
 * ISRC → track and UPC → album for the partner API (convex/tmm.ts). Jamendo has no
 * codes, so: MusicBrainz turns the code into title/artist, we look for that in our
 * catalogue, then on Jamendo, importing a verified match into `tracks`. Results
 * (misses too) are cached in `codeLookups`.
 *
 * shortcut: no cross-request throttle for MusicBrainz's ~1 req/s limit; the cache and
 * uncached 503 misses keep it workable. Move to a scheduled queue if imports keep hitting 503s.
 */

const MUSICBRAINZ_URL = "https://musicbrainz.org/ws/2/";
// MusicBrainz blocks clients without a descriptive User-Agent; a URL is an accepted contact.
const USER_AGENT = "LobbyLounge/1.0 ( https://www.lobbyloungemusic.com )";
export const MISS_TTL_MS = 30 * 24 * 60 * 60 * 1000;
// One ISRC can map to several recordings (remasters, compilations); try a few distinct ones.
const MAX_TARGETS = 3;

type Credit = { name: string; joinphrase?: string }[];

/* ── Cache ───────────────────────────────────────────────────────────────── */

export const getLookup = internalQuery({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const row = await ctx.db.query("codeLookups").withIndex("by_code", (q) => q.eq("code", code)).unique();
    if (!row) return null;
    if (row.trackId) return (await ctx.db.get(row.trackId)) ? row : null; // track deleted: look again
    if (!row.album && Date.now() - row.checkedAt > MISS_TTL_MS) return null;
    return row;
  },
});

export const saveLookup = internalMutation({
  args: {
    code: v.string(),
    trackId: v.optional(v.id("tracks")),
    album: v.optional(v.object({ artist: v.string(), name: v.string() })),
  },
  handler: (ctx, args) => upsertLookup(ctx, args),
});

async function upsertLookup(
  ctx: MutationCtx,
  { code, trackId, album }: { code: string; trackId?: Id<"tracks">; album?: { artist: string; name: string } },
) {
  const doc = { code, checkedAt: Date.now(), ...(trackId && { trackId }), ...(album && { album }) };
  const row = await ctx.db.query("codeLookups").withIndex("by_code", (q) => q.eq("code", code)).unique();
  if (row) await ctx.db.replace(row._id, doc);
  else await ctx.db.insert("codeLookups", doc);
}

/* ── Catalogue ───────────────────────────────────────────────────────────── */

const trackTarget = v.object({ title: v.string(), artist: v.string(), durationSec: v.union(v.number(), v.null()) });

export const findLocalTrack = internalQuery({
  args: { target: trackTarget },
  handler: async (ctx, { target }) => {
    const rows = await ctx.db
      .query("tracks")
      .withSearchIndex("search_name", (q) => q.search("name", target.title))
      .take(20);
    return rows.find((t) => isTrackMatch(t, target))?._id ?? null;
  },
});

export const findLocalAlbum = internalQuery({
  args: { target: v.object({ album: v.string(), artist: v.string() }) },
  handler: async (ctx, { target }) => {
    const rows = await ctx.db
      .query("tracks")
      .withSearchIndex("search_album", (q) => q.search("album", target.album))
      .take(50);
    const hit = rows.find((t) => isAlbumMatch(t, target));
    return hit ? { artist: hit.artist!, name: hit.album! } : null;
  },
});

/** Inserts Jamendo tracks, reusing an existing row with the same artist and name. */
export const importTracks = internalMutation({
  args: {
    tracks: v.array(
      v.object({
        name: v.string(),
        artist: v.string(),
        album: v.optional(v.string()),
        duration: v.number(),
        audioUrl: v.string(),
        coverImage: v.string(),
      }),
    ),
  },
  handler: async (ctx, { tracks }) => {
    const ids: Id<"tracks">[] = [];
    for (const track of tracks) {
      const existing = await ctx.db
        .query("tracks")
        .withIndex("by_artist", (q) => q.eq("artist", track.artist))
        .filter((q) => q.eq(q.field("name"), track.name))
        .first();
      ids.push(existing?._id ?? (await ctx.db.insert("tracks", track)));
    }
    return ids;
  },
});

/* ── Upstream APIs ───────────────────────────────────────────────────────── */

/** null on 404; throws on anything else not OK (503 = rate limited), which callers don't cache. */
async function musicBrainz<T>(path: string): Promise<T | null> {
  const res = await fetch(MUSICBRAINZ_URL + path, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`MusicBrainz ${res.status}`);
  return (await res.json()) as T;
}

/** Jamendo tracks with HTML entities decoded, as `syncPlaylist` stores them. */
async function jamendo(params: Record<string, string>) {
  const clientId = process.env.JAMENDO_CLIENT_ID;
  if (!clientId) throw new Error("JAMENDO_CLIENT_ID is not set");
  const url = new URL(JAMENDO_TRACKS_URL);
  for (const [k, val] of Object.entries({ client_id: clientId, format: "json", audioformat: "mp32", ...params })) {
    url.searchParams.set(k, val);
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Jamendo ${res.status}`);
  const data: { results?: JamendoTrack[] } = await res.json();
  if (!Array.isArray(data.results)) throw new Error("Jamendo returned an unexpected response shape");
  return data.results.map((t) => ({
    name: decodeEntities(t.name),
    artist: decodeEntities(t.artist_name),
    album: t.album_name ? decodeEntities(t.album_name) : undefined,
    duration: t.duration,
    audioUrl: t.audio,
    coverImage: t.image,
  }));
}

function distinct<T extends { artist: string }>(items: T[], key: (t: T) => string): T[] {
  const seen = new Set<string>();
  return items
    .filter((t) => t.artist && key(t) && !seen.has(key(t)) && seen.add(key(t)))
    .slice(0, MAX_TARGETS);
}

/* ── Resolvers (called from HTTP actions) ────────────────────────────────── */

/** Our track id for an ISRC, importing from Jamendo if needed; null when there's no verified match. */
export async function resolveIsrc(ctx: ActionCtx, isrc: string, albumName?: string): Promise<Id<"tracks"> | null> {
  const code = `isrc:${isrc}`;
  const cached = await ctx.runQuery(internal.codeLookup.getLookup, { code });
  if (cached) return cached.trackId ?? null;
  try {
    type Recording = { title: string; length?: number | null; "artist-credit"?: Credit };
    const data = await musicBrainz<{ recordings?: Recording[] }>(`isrc/${isrc}?inc=artists&fmt=json`);
    const targets: TrackTarget[] = distinct(
      (data?.recordings ?? []).map((r) => ({
        title: r.title,
        artist: creditName(r["artist-credit"]),
        durationSec: r.length ? Math.round(r.length / 1000) : null,
      })),
      (t) => `${normalize(t.title)}|${normalize(t.artist)}`,
    );

    let trackId: Id<"tracks"> | null = null;
    for (const target of targets) {
      trackId = await ctx.runQuery(internal.codeLookup.findLocalTrack, { target });
      if (trackId) break;
      const matches = (await jamendo({ namesearch: target.title, artist_name: target.artist, limit: "10" })).filter(
        (c) => isTrackMatch(c, target),
      );
      // album_name only breaks ties between otherwise equal matches.
      const best = matches.find((c) => albumName && normalize(c.album ?? "") === normalize(albumName)) ?? matches[0];
      if (best) {
        [trackId] = await ctx.runMutation(internal.codeLookup.importTracks, { tracks: [best] });
        break;
      }
    }
    await ctx.runMutation(internal.codeLookup.saveLookup, { code, trackId: trackId ?? undefined });
    return trackId;
  } catch (err) {
    // Upstream down or rate limited: a miss for now, but not cached.
    console.warn(`resolveIsrc ${isrc}:`, err instanceof Error ? err.message : err);
    return null;
  }
}

/** Our album (artist + name) for a UPC, importing its tracks from Jamendo if needed. */
export async function resolveUpc(ctx: ActionCtx, upc: string): Promise<{ artist: string; name: string } | null> {
  const code = `upc:${upc}`;
  const cached = await ctx.runQuery(internal.codeLookup.getLookup, { code });
  if (cached) return cached.album ?? null;
  try {
    // MusicBrainz stores some UPC-A barcodes in their 13-digit EAN form.
    const query = upc.length === 12 ? `barcode:(${upc} OR 0${upc})` : `barcode:${upc}`;
    type Release = { title: string; "artist-credit"?: Credit };
    const data = await musicBrainz<{ releases?: Release[] }>(`release?query=${encodeURIComponent(query)}&limit=5&fmt=json`);
    const targets: AlbumTarget[] = distinct(
      (data?.releases ?? []).map((r) => ({ album: r.title, artist: creditName(r["artist-credit"]) })),
      (t) => `${normalize(t.album)}|${normalize(t.artist)}`,
    );

    let album: { artist: string; name: string } | null = null;
    for (const target of targets) {
      album = await ctx.runQuery(internal.codeLookup.findLocalAlbum, { target });
      if (album) break;
      const tracks = (await jamendo({ album_name: target.album, artist_name: target.artist, limit: "200" })).filter(
        (c) => isAlbumMatch(c, target),
      );
      if (tracks.length) {
        await ctx.runMutation(internal.codeLookup.importTracks, { tracks });
        album = { artist: tracks[0].artist, name: tracks[0].album! };
        break;
      }
    }
    await ctx.runMutation(internal.codeLookup.saveLookup, { code, album: album ?? undefined });
    return album;
  } catch (err) {
    console.warn(`resolveUpc ${upc}:`, err instanceof Error ? err.message : err);
    return null;
  }
}

/* ── ISRC backfill for our own catalogue ─────────────────────────────────── */

/** Quoted MusicBrainz search phrase; quotes and backslashes would break out of it. */
const phrase = (s: string) => `"${s.replace(/[\\"]/g, " ")}"`;

const BACKFILL_BATCH = 50;
const MB_GAP_MS = 2000; // MusicBrainz asks for ≤1 req/s and still 503s at 1.1 s
const DEEZER_GAP_MS = 150; // Deezer allows 50 requests per 5 s
const DEEZER_SEARCH_URL = "https://api.deezer.com/search";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Deezer search hits (they include `isrc`). Plain text, not `artist:"…" track:"…"`, which
 * misses most indie tracks; `pickIsrc` does the filtering. Errors, quota included, come as 200 + `error`.
 */
async function deezerCandidates(name: string, artist: string): Promise<IsrcCandidate[]> {
  const url = `${DEEZER_SEARCH_URL}?q=${encodeURIComponent(`${artist} ${name}`)}&limit=25`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Deezer ${res.status}`);
  type Hit = { title: string; duration?: number; isrc?: string; artist?: { name: string } };
  const data: { data?: Hit[]; error?: { message?: string } } = await res.json();
  if (data.error) throw new Error(`Deezer: ${data.error.message ?? "error"}`);
  return (data.data ?? []).map((h) => ({
    title: h.title,
    artist: h.artist?.name ?? "",
    durationSec: h.duration || null,
    isrcs: h.isrc ? [h.isrc] : [],
  }));
}

async function musicBrainzCandidates(name: string, artist: string): Promise<IsrcCandidate[]> {
  type Recording = { title: string; length?: number | null; "artist-credit"?: Credit; isrcs?: string[] };
  const query = `recording:${phrase(name)} AND artist:${phrase(artist)}`;
  const data = await musicBrainz<{ recordings?: Recording[] }>(`recording?query=${encodeURIComponent(query)}&limit=25&fmt=json`);
  return (data?.recordings ?? []).map((r) => ({
    title: r.title,
    artist: creditName(r["artist-credit"]),
    durationSec: r.length ? Math.round(r.length / 1000) : null,
    isrcs: r.isrcs ?? [],
  }));
}

export const uncheckedTracks = internalQuery({
  args: { limit: v.number() },
  handler: (ctx, { limit }) =>
    ctx.db.query("tracks").withIndex("by_isrc_checked", (q) => q.eq("isrcCheckedAt", undefined)).take(limit),
});

export const setTrackIsrc = internalMutation({
  args: { trackId: v.id("tracks"), isrc: v.optional(v.string()) },
  handler: async (ctx, { trackId, isrc }) => {
    await ctx.db.patch(trackId, { isrc, isrcCheckedAt: Date.now() });
    // Prime the partner API's cache so `tracks/by-isrc` finds it without calling MusicBrainz.
    if (isrc) await upsertLookup(ctx, { code: `isrc:${isrc}`, trackId });
  },
});

/**
 * Looks up an ISRC (Deezer, then MusicBrainz) for every track not checked yet, one batch per run, rescheduling itself
 * until done: `npx convex run codeLookup:backfillIsrcs` (add `--prod` for production).
 * Stops if a whole batch fails (MusicBrainz down), leaving those rows for the next run.
 */
export const backfillIsrcs = internalAction({
  args: {},
  handler: async (ctx) => {
    const tracks = await ctx.runQuery(internal.codeLookup.uncheckedTracks, { limit: BACKFILL_BATCH });
    let found = 0;
    let failed = 0;
    for (const track of tracks) {
      try {
        let isrc: string | null = null;
        if (track.artist) {
          // Deezer first: wider catalogue and a looser rate limit. MusicBrainz only on a miss.
          isrc = pickIsrc(track, await deezerCandidates(track.name, track.artist));
          await sleep(DEEZER_GAP_MS);
          if (!isrc) {
            isrc = pickIsrc(track, await musicBrainzCandidates(track.name, track.artist));
            await sleep(MB_GAP_MS);
          }
        }
        await ctx.runMutation(internal.codeLookup.setTrackIsrc, { trackId: track._id, isrc: isrc ?? undefined });
        if (isrc) found++;
      } catch (err) {
        failed++;
        console.warn(`backfillIsrcs ${track._id}:`, err instanceof Error ? err.message : err);
        await sleep(MB_GAP_MS * 5); // back off after a 503 / quota error
      }
    }
    console.log(`backfillIsrcs: ${tracks.length} checked, ${found} ISRCs found, ${failed} failed`);
    if (tracks.length === BACKFILL_BATCH && failed < tracks.length) {
      await ctx.scheduler.runAfter(0, internal.codeLookup.backfillIsrcs, {});
    }
  },
});
