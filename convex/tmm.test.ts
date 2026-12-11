import { convexTest } from "convex-test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import schema from "./schema";
import { encodeKey } from "./tmm";

const OWNER = "user_owner";
const OTHER = "user_other";

async function setup() {
  const t = convexTest(schema, import.meta.glob("./**/*.ts"));
  const { token } = await t.withIdentity({ subject: OWNER }).action(api.apiTokens.create, { label: "TMM" });
  const call = async (method: string, path: string, body?: unknown, auth = token) => {
    const res = await t.fetch(`/tmm/v1${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  const track = (name: string, artist = "Nina Lune", album = "Blue Hour") =>
    t.run((ctx) => ctx.db.insert("tracks", { name, artist, album, duration: 200, audioUrl: "https://audio/x.mp3" }));
  return { t, token, call, track };
}

describe("tokens", () => {
  it("rejects missing, unknown, revoked and expired tokens", async () => {
    const { t, call } = await setup();
    expect((await call("GET", "/playlists", undefined, "")).status).toBe(401);
    expect((await call("GET", "/playlists", undefined, "ll_notarealtokennotarealtoken")).status).toBe(401);
    expect((await call("GET", "/playlists")).status).toBe(200);

    const [row] = await t.withIdentity({ subject: OWNER }).query(api.apiTokens.list, {});
    await t.run((ctx) => ctx.db.patch(row._id as Id<"apiTokens">, { expiresAt: Date.now() - 1 }));
    expect((await call("GET", "/playlists")).status).toBe(401);

    await t.withIdentity({ subject: OWNER }).mutation(api.apiTokens.revoke, { id: row._id });
    expect(await t.withIdentity({ subject: OWNER }).query(api.apiTokens.list, {})).toEqual([]);
  });

  it("never lists the hash, and curators can't create tokens", async () => {
    const { t } = await setup();
    const [row] = await t.withIdentity({ subject: OWNER }).query(api.apiTokens.list, {});
    expect(row).not.toHaveProperty("tokenHash");
    const curator = t.withIdentity({ subject: "user_staff", venue_owner: OWNER, org_role: "org:member" });
    await expect(curator.action(api.apiTokens.create, { label: "x" })).rejects.toThrow();
  });
});

describe("playlists", () => {
  it("creates, fills, lists, trims and deletes a playlist", async () => {
    const { t, call, track } = await setup();
    const a = await track("Song A");
    const b = await track("Song B");

    const created = await call("POST", "/playlists", { name: " Imported ", description: "From Spotify", isPublic: true, created_time: "2020-01-01T00:00:00Z" });
    expect(created.status).toBe(200);
    const { playlistId } = created.body;

    const added = await call("POST", `/playlists/${playlistId}/tracks`, { trackIds: [a, b, a], added_times: [1, 2, 3] });
    expect(added.status).toBe(200);
    expect(added.body.addItemIds).toHaveLength(3);
    expect(added.body.addItemIds[2]).toBe(added.body.addItemIds[0]); // duplicate returns the existing entry

    let list = await call("GET", "/playlists");
    expect(list.body.playlists).toEqual([{ playlistId, name: "Imported", description: "From Spotify", isPublic: true, trackCount: 2 }]);

    expect((await call("DELETE", `/playlists/${playlistId}/tracks`, { trackIds: [a] })).body).toEqual({ succeed: true });
    list = await call("GET", "/playlists");
    expect(list.body.playlists[0].trackCount).toBe(1);

    expect((await call("DELETE", "/playlists", { playlistIds: [playlistId] })).body).toEqual({ succeed: true });
    expect((await call("GET", "/playlists")).body.playlists).toEqual([]);

    const log = await t.withIdentity({ subject: OWNER }).query(api.activity.listRecent, {});
    expect(log.map((r) => r.actorName)).toEqual(["TuneMyMusic", "TuneMyMusic"]);
  });

  it("404s unknown tracks and other venues' playlists, 400s bad input", async () => {
    const { t, call, track } = await setup();
    const a = await track("Song A");
    const { playlistId } = (await call("POST", "/playlists", { name: "Mine" })).body;
    const theirs = await t.withIdentity({ subject: OTHER }).mutation(api.playlists.create, { name: "Theirs" });

    expect((await call("POST", `/playlists/${theirs}/tracks`, { trackIds: [a] })).body.error.code).toBe("playlist_not_found");
    expect((await call("POST", "/playlists/garbage/tracks", { trackIds: [a] })).status).toBe(404);
    expect((await call("POST", `/playlists/${playlistId}/tracks`, { trackIds: ["nope"] })).body.error.code).toBe("track_not_found");
    expect((await call("DELETE", "/playlists", { playlistIds: [playlistId, theirs] })).status).toBe(404);
    expect((await call("GET", "/playlists")).body.playlists).toHaveLength(1); // all-or-nothing

    expect((await call("POST", "/playlists", { name: "" })).status).toBe(400);
    expect((await call("POST", "/playlists", { name: "x", isPublic: "yes" })).status).toBe(400);
    expect((await call("POST", `/playlists/${playlistId}/tracks`, { trackIds: [a], added_times: [1, 2] })).status).toBe(400);
    expect((await call("POST", `/playlists/${playlistId}/tracks`, { trackIds: [] })).status).toBe(400);
  });

  it("reports a full playlist", async () => {
    const { t, call, track } = await setup();
    const a = await track("Song A");
    const b = await track("Song B");
    const { playlistId } = (await call("POST", "/playlists", { name: "Big" })).body;
    await t.run(async (ctx) => {
      for (let i = 0; i < 5000; i++) await ctx.db.insert("playlistTracks", { playlistId, trackId: a, position: i });
    });
    const res = await call("POST", `/playlists/${playlistId}/tracks`, { trackIds: [b] });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("playlist_full");
  });
});

describe("favorites", () => {
  it("loves tracks without un-blocking any, and counts artists and albums", async () => {
    const { t, call, track } = await setup();
    const a = await track("Song A");
    const blocked = await track("Song B");
    await t.withIdentity({ subject: OWNER }).mutation(api.trackReactions.set, { trackId: blocked, kind: "block" });

    expect((await call("POST", "/favorites/tracks", { trackIds: [a, blocked] })).status).toBe(200);
    expect((await call("POST", "/favorites/artists", { artistIds: [encodeKey("Nina Lune")] })).status).toBe(200);
    expect((await call("POST", "/favorites/albums", { albumIds: [encodeKey("Nina Lune\u0000Blue Hour")] })).status).toBe(200);
    expect((await call("POST", "/favorites/artists", { artistIds: [encodeKey("Nobody")] })).status).toBe(404);
    expect((await call("GET", "/favorites/counts")).body).toEqual({ tracksCount: 1, albumsCount: 1, artistsCount: 1 });

    await call("DELETE", "/favorites/tracks", { trackIds: [a, blocked] });
    const reactions = await t.withIdentity({ subject: OWNER }).query(api.trackReactions.listMine, {});
    expect(reactions.map((r) => r.kind)).toEqual(["block"]);
  });
});

describe("lookup", () => {
  it("searches tracks, artists and albums without audio", async () => {
    const { call, track } = await setup();
    const a = await track("Morning Light");

    const tracks = (await call("GET", "/search?q=morning&type=track")).body.results;
    expect(tracks).toEqual([{ id: a, name: "Morning Light", artists: ["Nina Lune"], duration: 200, isrc: null }]);
    expect((await call("GET", "/search?q=nina&type=artist")).body.results).toEqual([{ id: encodeKey("Nina Lune"), name: "Nina Lune" }]);
    expect((await call("GET", "/search?q=blue&type=album")).body.results).toEqual([
      { id: encodeKey("Nina Lune\u0000Blue Hour"), name: "Blue Hour", artists: ["Nina Lune"], trackCount: 1, upc: null },
    ]);
    expect((await call("GET", "/search?q=x&type=genre")).status).toBe(400);
  });

});

/* MusicBrainz + Jamendo stand-ins for the ISRC/UPC lookups. */
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const credit = (name: string) => [{ name, joinphrase: "" }];
const jamendoTrack = (name: string, artist_name: string, duration: number, album_name = "Night Drive") => ({
  name, artist_name, album_name, duration, audio: "https://audio/j.mp3", image: "https://img/j.jpg",
});

function stubUpstream(mb: () => Response, jamendo: unknown[] = []) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.startsWith("https://musicbrainz.org/")) return mb();
    if (url.startsWith("https://api.jamendo.com/")) return json({ results: jamendo });
    throw new Error(`unexpected fetch ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("JAMENDO_CLIENT_ID", "test");
  return fetchMock;
}
const jamendoCalls = (f: ReturnType<typeof stubUpstream>) => f.mock.calls.filter(([u]) => String(u).includes("jamendo")).length;

describe("ISRC and UPC", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const recording = (title: string, artist: string, length: number | null = 200_000) =>
    json({ recordings: [{ title, length, "artist-credit": credit(artist) }] });

  it("rejects malformed codes", async () => {
    const { call } = await setup();
    expect((await call("GET", "/tracks/by-isrc")).status).toBe(400);
    expect((await call("GET", "/tracks/by-isrc?isrc=nope")).status).toBe(400);
    expect((await call("GET", "/albums/by-upc?upc=12ab")).status).toBe(400);
  });

  it("matches a catalogue track without calling Jamendo", async () => {
    const { call, track } = await setup();
    const id = await track("Morning Light");
    const f = stubUpstream(() => recording("Morning Light", "Nina Lune"));
    const res = await call("GET", "/tracks/by-isrc?isrc=US-RC1-76-07839");
    expect(res.body).toEqual({ id, name: "Morning Light", artists: ["Nina Lune"], duration: 200, isrc: "USRC17607839" });
    expect(jamendoCalls(f)).toBe(0);
  });

  it("imports a verified Jamendo match once, then serves it from the cache", async () => {
    const { t, call } = await setup();
    const f = stubUpstream(() => recording("Velvet Road", "Kai Moreno", 241_000), [
      jamendoTrack("Velvet Road", "Someone Else", 241), // same title, wrong artist
      jamendoTrack("Velvet Road", "Kai Moreno", 242),
    ]);
    const first = await call("GET", "/tracks/by-isrc?isrc=USRC17607839");
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ name: "Velvet Road", artists: ["Kai Moreno"], duration: 242 });
    expect(JSON.stringify(first.body)).not.toContain("audio");

    const calls = f.mock.calls.length;
    expect((await call("GET", "/tracks/by-isrc?isrc=USRC17607839")).body.id).toBe(first.body.id);
    expect(f.mock.calls.length).toBe(calls);
    expect(await t.run((ctx) => ctx.db.query("tracks").collect())).toHaveLength(1);
  });

  it("never falls back to the closest result", async () => {
    const { call } = await setup();
    stubUpstream(() => recording("Velvet Road", "Kai Moreno", 241_000), [
      jamendoTrack("Velvet Road", "Kai Moreno", 300), // duration too far off
      jamendoTrack("Velvet Road (Remix)", "Kai Moreno", 241),
    ]);
    expect((await call("GET", "/tracks/by-isrc?isrc=USRC17607839")).body.error.code).toBe("track_not_found");
  });

  it("caches a MusicBrainz 404 but not a 503", async () => {
    const { call } = await setup();
    let f = stubUpstream(() => json({ error: "busy" }, 503));
    expect((await call("GET", "/tracks/by-isrc?isrc=USRC17607839")).status).toBe(404);
    expect((await call("GET", "/tracks/by-isrc?isrc=USRC17607839")).status).toBe(404);
    expect(f).toHaveBeenCalledTimes(2);

    f = stubUpstream(() => json({ error: "Not Found" }, 404));
    await call("GET", "/tracks/by-isrc?isrc=USRC17607839");
    await call("GET", "/tracks/by-isrc?isrc=USRC17607839");
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("imports an album by UPC", async () => {
    const { call } = await setup();
    stubUpstream(
      () => json({ releases: [{ title: "Night Drive", "artist-credit": credit("Kai Moreno") }] }),
      [jamendoTrack("Velvet Road", "Kai Moreno", 241), jamendoTrack("Neon Rain", "Kai Moreno", 198), jamendoTrack("Other", "Kai Moreno", 100, "Elsewhere")],
    );
    const res = await call("GET", "/albums/by-upc?upc=886443927087");
    expect(res.body).toEqual({
      id: encodeKey("Kai Moreno\u0000Night Drive"),
      name: "Night Drive",
      artists: ["Kai Moreno"],
      trackCount: 2,
      upc: "886443927087",
    });
  });

  it("answers from codes stored on the catalogue without calling MusicBrainz", async () => {
    const { t, call } = await setup();
    const f = stubUpstream(() => json({}, 500));
    const id = await t.run((ctx) =>
      ctx.db.insert("tracks", { name: "Morning Light", artist: "Nina Lune", album: "Blue Hour", isrc: "USRC17607839", upc: "886443927087" }),
    );
    expect((await call("GET", "/tracks/by-isrc?isrc=USRC17607839")).body.id).toBe(id);
    expect((await call("GET", "/albums/by-upc?upc=886443927087")).body).toMatchObject({ name: "Blue Hour", upc: "886443927087" });
    expect(f).not.toHaveBeenCalled();
  });

  it("purges one source's codes and their cache rows", async () => {
    const { t } = await setup();
    const now = Date.now();
    const [mb, dz] = await t.run(async (ctx) => [
      await ctx.db.insert("tracks", { name: "A", isrc: "USRC17607839", isrcSource: "musicbrainz", isrcCheckedAt: now }),
      await ctx.db.insert("tracks", { name: "B", isrc: "GBCEE0700025", isrcSource: "deezer", isrcCheckedAt: now, upc: "886443927087", upcSource: "deezer", upcCheckedAt: now }),
    ]);
    await t.run((ctx) => ctx.db.insert("codeLookups", { code: "isrc:GBCEE0700025", trackId: dz, checkedAt: now }));
    expect(await t.mutation(internal.codeLookup.purgeCodes, { source: "deezer" })).toBe(1);
    const [a, b] = await t.run(async (ctx) => [await ctx.db.get(mb), await ctx.db.get(dz)]);
    expect(a!.isrc).toBe("USRC17607839");
    expect([b!.isrc, b!.isrcCheckedAt, b!.upc, b!.upcCheckedAt]).toEqual([undefined, undefined, undefined, undefined]);
    expect(await t.run((ctx) => ctx.db.query("codeLookups").collect())).toHaveLength(0);
  });
});

describe("CORS", () => {
  it("answers preflights without a key and allows any origin on responses", async () => {
    const { t, token } = await setup();
    for (const path of ["/tmm/v1/playlists", "/tmm/v1/playlists/abc/tracks", "/tmm/v1/search"]) {
      const pre = await t.fetch(path, { method: "OPTIONS" });
      expect(pre.status).toBe(204);
      expect(pre.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(pre.headers.get("Access-Control-Allow-Headers")).toContain("Authorization");
    }
    const ok = await t.fetch("/tmm/v1/playlists", { headers: { Authorization: `Bearer ${token}` } });
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe("*");
    const denied = await t.fetch("/tmm/v1/playlists");
    expect(denied.status).toBe(401);
    expect(denied.headers.get("Access-Control-Allow-Origin")).toBe("*"); // so the browser can read the error
  });
});
