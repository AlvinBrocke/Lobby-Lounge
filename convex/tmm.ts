import { httpAction, internalMutation, internalQuery, type ActionCtx, type QueryCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { PublicHttpAction } from "convex/server";
import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { logActivity } from "./lib/activity";
import { TMM_ACTOR, apiError, bearerToken, errorResponse, hashToken, json, preflight } from "./lib/apiAuth";
import { MAX_PLAYLIST_TRACKS, cleanDescription, cleanName, deletePlaylist } from "./playlists";
import { resolveIsrc, resolveUpc } from "./codeLookup";
import { cleanIsrc, cleanUpc } from "./lib/codeLookup";

/**
 * TuneMyMusic partner API, served at `<CONVEX_SITE_URL>/tmm/v1/…` (routes in
 * convex/http.ts, reference in docs/tmm-api.md). Each HTTP action resolves the
 * bearer token to the venue owner and calls an internal function with that id:
 * there is no Clerk identity here, so `requireUser()` can't be used.
 *
 * Never return `audioUrl` from here; playback stays behind `canPlay()`.
 */

export const MAX_BATCH = 100;
export const MAX_FAVORITES = 5000;

/* ── Ids for artists and albums, which aren't tables ─────────────────────── */

const ALBUM_SEP = "\u0000";

export function encodeKey(key: string): string {
  const bytes = new TextEncoder().encode(key);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeKey(id: string): string | null {
  try {
    const bin = atob(id.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

/* ── Internal functions ──────────────────────────────────────────────────── */

/** The caller's playlist, or 404 for missing, malformed or someone else's (never reveal which). */
async function venuePlaylist(ctx: QueryCtx, clerkUserId: string, id: string): Promise<Doc<"playlists">> {
  const playlistId = ctx.db.normalizeId("playlists", id);
  const playlist = playlistId && (await ctx.db.get(playlistId));
  if (!playlist || playlist.clerkUserId !== clerkUserId) throw apiError(404, "playlist_not_found", `Playlist ${id} not found`);
  return playlist;
}

/** Catalogue track ids, all-or-nothing: one unknown id fails the batch. */
async function catalogueTracks(ctx: QueryCtx, ids: string[]): Promise<Id<"tracks">[]> {
  return await Promise.all(
    ids.map(async (id) => {
      const trackId = ctx.db.normalizeId("tracks", id);
      if (!trackId || !(await ctx.db.get(trackId))) throw apiError(404, "track_not_found", `Track ${id} not found`);
      return trackId;
    }),
  );
}

/** Runs the shared validators, turning their plain Errors into 400s. */
function valid<T>(fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    throw apiError(400, "invalid_request", e instanceof Error ? e.message : String(e));
  }
}

export const createPlaylist = internalMutation({
  args: { clerkUserId: v.string(), name: v.string(), description: v.optional(v.string()), isPublic: v.boolean() },
  handler: async (ctx, { clerkUserId, ...args }) => {
    const name = valid(() => cleanName(args.name));
    const description = valid(() => cleanDescription(args.description));
    const id = await ctx.db.insert("playlists", { clerkUserId, name, description, isPublic: args.isPublic });
    await logActivity(ctx, clerkUserId, `Imported playlist "${name}"`, TMM_ACTOR);
    return id;
  },
});

export const listPlaylists = internalQuery({
  args: { clerkUserId: v.string() },
  handler: async (ctx, { clerkUserId }) => {
    const playlists = await ctx.db
      .query("playlists")
      .withIndex("by_clerk_user", (q) => q.eq("clerkUserId", clerkUserId))
      .collect();
    return await Promise.all(
      playlists.map(async (p) => ({
        playlistId: p._id,
        name: p.name,
        description: p.description ?? "",
        isPublic: p.isPublic,
        trackCount: (
          await ctx.db
            .query("playlistTracks")
            .withIndex("by_playlist", (q) => q.eq("playlistId", p._id))
            .collect()
        ).length,
      })),
    );
  },
});

/** Appends in the order given; a track already in the playlist returns its existing entry id. */
export const addPlaylistTracks = internalMutation({
  args: { clerkUserId: v.string(), playlistId: v.string(), trackIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    const playlist = await venuePlaylist(ctx, args.clerkUserId, args.playlistId);
    const trackIds = await catalogueTracks(ctx, args.trackIds);
    const entries = await ctx.db
      .query("playlistTracks")
      .withIndex("by_playlist", (q) => q.eq("playlistId", playlist._id))
      .collect();
    const existing = new Map<string, Id<"playlistTracks">>(entries.map((e) => [e.trackId, e._id]));
    const newCount = new Set(trackIds.filter((id) => !existing.has(id))).size;
    if (entries.length + newCount > MAX_PLAYLIST_TRACKS) {
      throw apiError(409, "playlist_full", `A playlist holds at most ${MAX_PLAYLIST_TRACKS} tracks`);
    }
    // After the highest position, not `entries.length` (see playlists.addTrack).
    let next = entries.reduce((max, e) => Math.max(max, e.position), -1) + 1;
    const addItemIds: Id<"playlistTracks">[] = [];
    for (const trackId of trackIds) {
      let itemId = existing.get(trackId);
      if (!itemId) {
        itemId = await ctx.db.insert("playlistTracks", { playlistId: playlist._id, trackId, position: next++ });
        existing.set(trackId, itemId);
      }
      addItemIds.push(itemId);
    }
    return addItemIds;
  },
});

export const removePlaylistTracks = internalMutation({
  args: { clerkUserId: v.string(), playlistId: v.string(), trackIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    const playlist = await venuePlaylist(ctx, args.clerkUserId, args.playlistId);
    for (const id of args.trackIds) {
      const trackId = ctx.db.normalizeId("tracks", id);
      if (!trackId) continue; // not in the catalogue, so not in the playlist either
      const rows = await ctx.db
        .query("playlistTracks")
        .withIndex("by_playlist_and_track", (q) => q.eq("playlistId", playlist._id).eq("trackId", trackId))
        .collect();
      for (const row of rows) await ctx.db.delete(row._id);
    }
  },
});

/** All-or-nothing: every id is checked before anything is deleted. */
export const deletePlaylists = internalMutation({
  args: { clerkUserId: v.string(), playlistIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    const playlists = await Promise.all(args.playlistIds.map((id) => venuePlaylist(ctx, args.clerkUserId, id)));
    for (const p of new Map(playlists.map((p) => [p._id, p])).values()) {
      await deletePlaylist(ctx, p);
      await logActivity(ctx, args.clerkUserId, `Deleted playlist "${p.name}"`, TMM_ACTOR);
    }
  },
});

async function likedTracks(ctx: QueryCtx, clerkUserId: string) {
  const rows = await ctx.db
    .query("trackReactions")
    .withIndex("by_clerk_user", (q) => q.eq("clerkUserId", clerkUserId))
    .collect();
  return rows.filter((r) => r.kind === "like");
}

/** Loves tracks. A track the venue blocked stays blocked; its reaction id is still returned. */
export const addFavoriteTracks = internalMutation({
  args: { clerkUserId: v.string(), trackIds: v.array(v.string()) },
  handler: async (ctx, { clerkUserId, ...args }) => {
    const trackIds = await catalogueTracks(ctx, args.trackIds);
    let count = (await likedTracks(ctx, clerkUserId)).length;
    const addItemIds: Id<"trackReactions">[] = [];
    for (const trackId of trackIds) {
      const existing = await ctx.db
        .query("trackReactions")
        .withIndex("by_user_and_track", (q) => q.eq("clerkUserId", clerkUserId).eq("trackId", trackId))
        .unique();
      if (existing) {
        addItemIds.push(existing._id);
        continue;
      }
      if (++count > MAX_FAVORITES) throw apiError(409, "favorites_full", `At most ${MAX_FAVORITES} favourite tracks`);
      addItemIds.push(await ctx.db.insert("trackReactions", { clerkUserId, trackId, kind: "like" }));
    }
    return addItemIds;
  },
});

/** Un-loves tracks. Blocks are left alone. */
export const removeFavoriteTracks = internalMutation({
  args: { clerkUserId: v.string(), trackIds: v.array(v.string()) },
  handler: async (ctx, { clerkUserId, trackIds }) => {
    for (const id of trackIds) {
      const trackId = ctx.db.normalizeId("tracks", id);
      if (!trackId) continue;
      const row = await ctx.db
        .query("trackReactions")
        .withIndex("by_user_and_track", (q) => q.eq("clerkUserId", clerkUserId).eq("trackId", trackId))
        .unique();
      if (row?.kind === "like") await ctx.db.delete(row._id);
    }
  },
});

/** Whether the catalogue has the artist (`key` = name) or album (`key` = artist\0album). */
async function inCatalogue(ctx: QueryCtx, kind: "artist" | "album", key: string): Promise<boolean> {
  const [artist, album] = kind === "album" ? key.split(ALBUM_SEP) : [key];
  if (!artist || (kind === "album" && !album)) return false;
  const byArtist = ctx.db.query("tracks").withIndex("by_artist", (q) => q.eq("artist", artist));
  const hit = kind === "album" ? await byArtist.filter((q) => q.eq(q.field("album"), album)).first() : await byArtist.first();
  return hit !== null;
}

export const addFavorites = internalMutation({
  args: { clerkUserId: v.string(), kind: v.union(v.literal("artist"), v.literal("album")), ids: v.array(v.string()) },
  handler: async (ctx, { clerkUserId, kind, ids }) => {
    const keys = await Promise.all(
      ids.map(async (id) => {
        const key = decodeKey(id);
        if (key === null || !(await inCatalogue(ctx, kind, key))) throw apiError(404, `${kind}_not_found`, `${kind} ${id} not found`);
        return key;
      }),
    );
    let count = (await favoriteRows(ctx, clerkUserId, kind)).length;
    const addItemIds: Id<"favorites">[] = [];
    for (const key of keys) {
      const existing = await ctx.db
        .query("favorites")
        .withIndex("by_user_kind_key", (q) => q.eq("clerkUserId", clerkUserId).eq("kind", kind).eq("key", key))
        .unique();
      if (existing) {
        addItemIds.push(existing._id);
        continue;
      }
      if (++count > MAX_FAVORITES) throw apiError(409, "favorites_full", `At most ${MAX_FAVORITES} favourite ${kind}s`);
      addItemIds.push(await ctx.db.insert("favorites", { clerkUserId, kind, key }));
    }
    return addItemIds;
  },
});

async function favoriteRows(ctx: QueryCtx, clerkUserId: string, kind: "artist" | "album") {
  return await ctx.db
    .query("favorites")
    .withIndex("by_user_kind_key", (q) => q.eq("clerkUserId", clerkUserId).eq("kind", kind))
    .collect();
}

export const favoriteCounts = internalQuery({
  args: { clerkUserId: v.string() },
  handler: async (ctx, { clerkUserId }) => ({
    tracksCount: (await likedTracks(ctx, clerkUserId)).length,
    albumsCount: (await favoriteRows(ctx, clerkUserId, "album")).length,
    artistsCount: (await favoriteRows(ctx, clerkUserId, "artist")).length,
  }),
});

const SEARCH_LIMIT = 20;

/** Catalogue search, shaped per the TMM spec. Artists and albums are grouped from tracks. */
export const search = internalQuery({
  args: { query: v.string(), type: v.union(v.literal("track"), v.literal("artist"), v.literal("album")) },
  handler: async (ctx, { query, type }) => {
    if (type === "track") {
      const tracks = await ctx.db
        .query("tracks")
        .withSearchIndex("search_name", (q) => q.search("name", query))
        .take(SEARCH_LIMIT);
      return tracks.map((t) => ({ id: t._id, name: t.name, artists: t.artist ? [t.artist] : [], duration: t.duration ?? null, isrc: t.isrc ?? null }));
    }
    if (type === "artist") {
      // One row per song, so read more than we return and group.
      const tracks = await ctx.db
        .query("tracks")
        .withSearchIndex("search_artist", (q) => q.search("artist", query))
        .take(SEARCH_LIMIT * 10);
      const names = [...new Set(tracks.map((t) => t.artist!).filter(Boolean))].slice(0, SEARCH_LIMIT);
      return names.map((name) => ({ id: encodeKey(name), name }));
    }
    const tracks = await ctx.db
      .query("tracks")
      .withSearchIndex("search_album", (q) => q.search("album", query))
      .take(SEARCH_LIMIT * 10);
    const albums = new Map<string, { artist: string; album: string }>();
    for (const t of tracks) {
      if (t.artist && t.album) albums.set(`${t.artist}${ALBUM_SEP}${t.album}`, { artist: t.artist, album: t.album });
    }
    return await Promise.all([...albums.values()].slice(0, SEARCH_LIMIT).map(({ artist, album }) => albumRow(ctx, artist, album)));
  },
});

/** An album as search and by-upc return it. */
async function albumRow(ctx: QueryCtx, artist: string, album: string) {
  const rows = await ctx.db
    .query("tracks")
    .withIndex("by_artist", (q) => q.eq("artist", artist))
    .filter((q) => q.eq(q.field("album"), album))
    .collect();
  // The Jamendo sync can store a song more than once; count it once.
  return {
    id: encodeKey(`${artist}${ALBUM_SEP}${album}`),
    name: album,
    artists: [artist],
    trackCount: new Set(rows.map((r) => r.name)).size,
    upc: rows.find((r) => r.upc)?.upc ?? null,
  };
}

export const trackSummary = internalQuery({
  args: { id: v.id("tracks") },
  handler: async (ctx, { id }) => {
    const t = await ctx.db.get(id);
    return t && { id: t._id, name: t.name, artists: t.artist ? [t.artist] : [], duration: t.duration ?? null, isrc: t.isrc ?? null };
  },
});

export const albumSummary = internalQuery({
  args: { artist: v.string(), name: v.string() },
  handler: async (ctx, { artist, name }) => albumRow(ctx, artist, name),
});

/* ── HTTP layer ──────────────────────────────────────────────────────────── */

/** CORS preflight for every route; needs no key (browsers never send one on OPTIONS). */
export const preflightHttp = httpAction(async () => preflight());

type Handler = (ctx: ActionCtx, request: Request, clerkUserId: string) => Promise<unknown>;

/** Wraps a handler with token auth and JSON/error responses. */
function endpoint(handler: Handler): PublicHttpAction {
  return httpAction(async (ctx, request) => {
    try {
      const token = bearerToken(request);
      const clerkUserId = token && (await ctx.runMutation(internal.apiTokens.resolve, { tokenHash: await hashToken(token) }));
      if (!clerkUserId) throw apiError(401, "unauthorized", "Missing, invalid or expired token");
      return json(await handler(ctx, request, clerkUserId));
    } catch (err) {
      return errorResponse(err);
    }
  });
}

async function body(request: Request): Promise<Record<string, unknown>> {
  const parsed: unknown = await request.json().catch(() => null);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw apiError(400, "invalid_request", "Body must be a JSON object");
  }
  return parsed as Record<string, unknown>;
}

/** A non-empty list of at most MAX_BATCH string ids. */
function ids(b: Record<string, unknown>, key: string): string[] {
  const list = b[key];
  if (!Array.isArray(list) || list.length === 0 || list.length > MAX_BATCH || !list.every((x) => typeof x === "string" && x.length <= 512)) {
    throw apiError(400, "invalid_request", `${key} must be a list of 1–${MAX_BATCH} ids`);
  }
  return list;
}

/**
 * Optional `added_times` (ISO strings or epoch numbers), one per id. Accepted
 * and checked, not stored. shortcut: original timestamps are dropped; add a
 * field if the app ever shows "date added".
 */
function checkTimes(b: Record<string, unknown>, count: number): void {
  const times = b.added_times;
  if (times === undefined || times === null) return;
  const ok = Array.isArray(times) && times.length === count && times.every((t) => !Number.isNaN(new Date(t as string | number).getTime()));
  if (!ok) throw apiError(400, "invalid_request", "added_times must be one timestamp per id");
}

function str(b: Record<string, unknown>, key: string, required: boolean): string | undefined {
  const value = b[key];
  if (value === undefined || value === null) {
    if (required) throw apiError(400, "invalid_request", `${key} is required`);
    return undefined;
  }
  if (typeof value !== "string") throw apiError(400, "invalid_request", `${key} must be a string`);
  return value;
}

/** `/tmm/v1/playlists/<id>/tracks` → `<id>`, else 404. */
function playlistIdFromPath(request: Request): string {
  const match = /^\/tmm\/v1\/playlists\/([^/]+)\/tracks\/?$/.exec(new URL(request.url).pathname);
  if (!match) throw apiError(404, "not_found", "No such endpoint");
  return decodeURIComponent(match[1]);
}

export const createPlaylistHttp = endpoint(async (ctx, request, clerkUserId) => {
  const b = await body(request);
  if (b.isPublic !== undefined && typeof b.isPublic !== "boolean") throw apiError(400, "invalid_request", "isPublic must be a boolean");
  const playlistId = await ctx.runMutation(internal.tmm.createPlaylist, {
    clerkUserId,
    name: str(b, "name", true)!,
    description: str(b, "description", false),
    isPublic: (b.isPublic as boolean | undefined) ?? false,
  });
  return { playlistId };
});

export const listPlaylistsHttp = endpoint(async (ctx, _request, clerkUserId) => ({
  playlists: await ctx.runQuery(internal.tmm.listPlaylists, { clerkUserId }),
}));

export const deletePlaylistsHttp = endpoint(async (ctx, request, clerkUserId) => {
  await ctx.runMutation(internal.tmm.deletePlaylists, { clerkUserId, playlistIds: ids(await body(request), "playlistIds") });
  return { succeed: true };
});

export const addPlaylistTracksHttp = endpoint(async (ctx, request, clerkUserId) => {
  const playlistId = playlistIdFromPath(request);
  const b = await body(request);
  const trackIds = ids(b, "trackIds");
  checkTimes(b, trackIds.length);
  return { addItemIds: await ctx.runMutation(internal.tmm.addPlaylistTracks, { clerkUserId, playlistId, trackIds }) };
});

export const removePlaylistTracksHttp = endpoint(async (ctx, request, clerkUserId) => {
  const playlistId = playlistIdFromPath(request);
  await ctx.runMutation(internal.tmm.removePlaylistTracks, { clerkUserId, playlistId, trackIds: ids(await body(request), "trackIds") });
  return { succeed: true };
});

export const addFavoriteTracksHttp = endpoint(async (ctx, request, clerkUserId) => {
  const b = await body(request);
  const trackIds = ids(b, "trackIds");
  checkTimes(b, trackIds.length);
  return { addItemIds: await ctx.runMutation(internal.tmm.addFavoriteTracks, { clerkUserId, trackIds }) };
});

export const removeFavoriteTracksHttp = endpoint(async (ctx, request, clerkUserId) => {
  await ctx.runMutation(internal.tmm.removeFavoriteTracks, { clerkUserId, trackIds: ids(await body(request), "trackIds") });
  return { succeed: true };
});

function addFavoritesHttp(kind: "artist" | "album"): PublicHttpAction {
  return endpoint(async (ctx, request, clerkUserId): Promise<{ addItemIds: string[] }> => {
    const b = await body(request);
    const list = ids(b, `${kind}Ids`);
    checkTimes(b, list.length);
    return { addItemIds: await ctx.runMutation(internal.tmm.addFavorites, { clerkUserId, kind, ids: list }) };
  });
}
export const addFavoriteArtistsHttp = addFavoritesHttp("artist");
export const addFavoriteAlbumsHttp = addFavoritesHttp("album");

export const favoriteCountsHttp = endpoint(async (ctx, _request, clerkUserId) =>
  ctx.runQuery(internal.tmm.favoriteCounts, { clerkUserId }),
);

export const searchHttp = endpoint(async (ctx, request) => {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") ?? params.get("query") ?? "").trim().slice(0, 200);
  const type = params.get("type") ?? "track";
  if (!query) throw apiError(400, "invalid_request", "q is required");
  if (type !== "track" && type !== "artist" && type !== "album") throw apiError(400, "invalid_request", "type must be track, artist or album");
  return { results: await ctx.runQuery(internal.tmm.search, { query, type }) };
});

/**
 * Best-effort: MusicBrainz → our catalogue → Jamendo import (convex/codeLookup.ts).
 * A 404 means no verified match, and TMM falls back to Search.
 */
export const trackByIsrcHttp = endpoint(async (ctx, request) => {
  const params = new URL(request.url).searchParams;
  const isrc = cleanIsrc(params.get("isrc") ?? "");
  if (!isrc) throw apiError(400, "invalid_request", "isrc must be a 12-character ISRC");
  const trackId = await resolveIsrc(ctx, isrc, params.get("album_name") ?? undefined);
  const track = trackId && (await ctx.runQuery(internal.tmm.trackSummary, { id: trackId }));
  if (!track) throw apiError(404, "track_not_found", "Track not found");
  return track;
});

export const albumByUpcHttp = endpoint(async (ctx, request) => {
  const upc = cleanUpc(new URL(request.url).searchParams.get("upc") ?? "");
  if (!upc) throw apiError(400, "invalid_request", "upc must be a 12–14 digit barcode");
  const album = await resolveUpc(ctx, upc);
  const row = album && (await ctx.runQuery(internal.tmm.albumSummary, album));
  if (!row || row.trackCount === 0) throw apiError(404, "album_not_found", "Album not found");
  return row;
});
