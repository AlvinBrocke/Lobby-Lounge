# Lobby Lounge Partner API — TuneMyMusic integration

**Version:** v1 · **Last updated:** 2026-11-30 · **Machine-readable spec:** [`tmm-openapi.yaml`](./tmm-openapi.yaml) (imports into Postman or Insomnia)

This API lets TuneMyMusic (TMM) move a user's library into a Lobby Lounge venue. It implements every method in TMM's *Integration Requirements Specification*. Lobby Lounge is background music for businesses, and each account is a **venue** with its own playlists and favourites.

| | |
|---|---|
| Base URL (staging) | `https://third-mink-712.convex.site/tmm/v1`: test data only, use it for integration testing |
| Base URL (production) | `https://<deployment>.convex.site/tmm/v1` (Lobby Lounge sends the production host separately) |
| Format | JSON request and response bodies, UTF-8 |
| Auth | `Authorization: Bearer ll_…` (one key per venue) |
| Batch size | 1–100 ids per request |
| Rate limits | None enforced in v1 |

Source of truth in this repo: routes in `convex/http.ts`, handlers in `convex/tmm.ts`, keys in `convex/apiTokens.ts`, tests in `convex/tmm.test.ts`. Update this file and the OpenAPI spec whenever those change.

---

## 1. Quick start

A typical playlist import makes three calls:

```bash
BASE="https://<deployment>.convex.site/tmm/v1"
KEY="ll_…"   # from the venue's Settings → Integrations

# 1. Find the track in our catalogue: by ISRC first, then search (see §9)
curl "$BASE/tracks/by-isrc?isrc=USRC17607839" -H "Authorization: Bearer $KEY"
curl "$BASE/search?q=morning%20light&type=track" -H "Authorization: Bearer $KEY"

# 2. Create the playlist
curl -X POST "$BASE/playlists" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"name":"Brunch","description":"Imported from Spotify","isPublic":false}'

# 3. Add the matched tracks, in playlist order
curl -X POST "$BASE/playlists/<playlistId>/tracks" -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" -d '{"trackIds":["<trackId>","<trackId>"]}'
```

---

## 2. Authentication

Every request needs a venue API key in the `Authorization` header:

```
Authorization: Bearer ll_Xk3v9…   (ll_ followed by 43 URL-safe characters)
```

- **Getting a key.** The venue owner or an admin opens **Settings → Integrations → Create API key** in Lobby Lounge. The key is shown once. Lobby Lounge stores only its SHA-256 hash, so a lost key can't be recovered; create a new one instead. Curators (staff without admin rights) can't create keys.
- **Scope.** A key reads and writes one venue's playlists and favourites. It has no access to playback, billing or other venues.
- **Lifetime.** 90 days from creation. The venue can revoke a key at any time, and it stops working immediately.
- **Failure.** A missing, malformed, unknown, revoked or expired key returns `401 unauthorized`. Don't retry; ask the venue for a new key.
- **Auto-Login** (TMM's server-to-server redirect brief) is not available yet. It will hand TMM a key of this same kind.

Treat keys as passwords: send them only over HTTPS, and never log them or put them in URLs.

---

## 3. Conventions

**Ids** are opaque strings. Store them as returned and pass them back unchanged.

- `playlistId`, `trackId` and `addItemId` are Lobby Lounge document ids, for example `k57f2m9q8rds3w1x0v6ntc4bha7yz9e2`.
- Artist and album ids come from `search`, for example `TmluYSBMdW5l`. Don't build them yourself.

**Batches.** Every id list (`trackIds`, `playlistIds`, `artistIds`, `albumIds`) must hold 1–100 strings of at most 512 characters each. Split larger imports into several requests.

**Timestamps.** `created_time` and `added_times` are optional. When sent, each value must be an ISO-8601 string (`"2024-03-01T09:30:00Z"`) or epoch milliseconds (`1709285400000`). `added_times` must have exactly one entry per id. They're validated but **not stored**, and they never reorder a playlist.

**Atomic batches.** Each write request either fully succeeds or changes nothing. One unknown id, or one playlist the venue doesn't own, fails the whole request.

**Idempotent adds.** Adding a track, artist or album that's already present doesn't duplicate it. The response returns the existing item's id in that position, so retrying a request after a timeout is safe. Every add and delete can be retried. **`POST /playlists` is the exception:** each call creates a new playlist. If a create times out, call `GET /playlists` to see whether it went through before trying again.

**Ownership.** A playlist that belongs to another venue, or to the built-in curated catalogue, is reported as `playlist_not_found`, never as forbidden.

**Activity log.** Playlist creation and deletion appear in the venue's activity log as made by "TuneMyMusic".

---

## 4. Errors

Every error has the same shape:

```json
{ "error": { "code": "playlist_full", "message": "A playlist holds at most 5000 tracks" } }
```

Branch on `code`. The `message` text may change.

| Status | `code` | When | What to do |
|---|---|---|---|
| 400 | `invalid_request` | Body isn't a JSON object; required field missing; wrong type; id list empty or over 100; `added_times` length mismatch; name empty or over 80 chars; description over 300 chars | Fix the request; don't retry as is |
| 401 | `unauthorized` | Missing, invalid, revoked or expired key | Ask the venue for a new key |
| 404 | `playlist_not_found` | Playlist id unknown, malformed, or not this venue's | Re-list playlists |
| 404 | `track_not_found` | A track id in the batch isn't in the catalogue; an ISRC with no verified match | Drop that id, or match through `search` |
| 404 | `artist_not_found` / `album_not_found` | An artist or album id isn't in the catalogue; a UPC with no verified match | Drop that id, or match through `search` |
| 404 | `not_found` | Path under `/playlists/` that isn't `/playlists/{id}/tracks` | Check the path |
| 409 | `playlist_full` | The add would take the playlist past 5,000 tracks | Start a second playlist |
| 409 | `favorites_full` | The add would take favourite tracks, artists or albums past 5,000 each | Stop adding that kind |
| 500 | `internal_error` | Unexpected server error | Retry with backoff; report if it persists |

Paths outside the documented routes get the platform's plain-text `404`, not this JSON shape.

---

## 5. Endpoints

All paths below are relative to the base URL. Every endpoint needs the `Authorization` header from §2.

### 5.1 Playlists

#### CreatePlaylist: `POST /playlists`

Creates an empty playlist in the venue.

| Field | Type | Required | Rules |
|---|---|---|---|
| `name` | string | yes | Trimmed, 1–80 characters |
| `description` | string | no | Trimmed, up to 300 characters |
| `isPublic` | boolean | no | Default `false` |
| `created_time` | string \| number | no | Accepted and ignored |

```json
// Request
{ "name": "Brunch", "description": "Imported from Spotify", "isPublic": false, "created_time": "2023-06-01T10:00:00Z" }
// 200 OK
{ "playlistId": "k57f2m9q8rds3w1x0v6ntc4bha7yz9e2" }
```

Errors: `400 invalid_request`.

#### GetUserPlaylists: `GET /playlists`

Lists the venue's own playlists. The built-in curated catalogue isn't included.

```json
// 200 OK
{
  "playlists": [
    { "playlistId": "k57f2m9q8rds3w1x0v6ntc4bha7yz9e2", "name": "Brunch", "description": "Imported from Spotify", "isPublic": false, "trackCount": 42 }
  ]
}
```

`description` is `""` when the playlist has none. The list isn't paginated, and order isn't guaranteed.

#### AddTracksToPlaylist: `POST /playlists/{playlistId}/tracks`

Appends tracks to the end of a playlist, in the order of `trackIds`.

| Field | Type | Required | Rules |
|---|---|---|---|
| `trackIds` | string[] | yes | 1–100 catalogue track ids |
| `added_times` | (string \| number)[] | no | One per id; ignored |

```json
// Request
{ "trackIds": ["j9a…01", "j9a…02", "j9a…01"], "added_times": ["2023-06-01T10:00:00Z", "2023-06-02T10:00:00Z", "2023-06-03T10:00:00Z"] }
// 200 OK: one addItemId per input id; the repeated track returns the same id
{ "addItemIds": ["m2c…aa", "m2c…ab", "m2c…aa"] }
```

Errors: `400 invalid_request`, `404 playlist_not_found`, `404 track_not_found`, `409 playlist_full`.

#### DeleteTrackFromPlaylist: `DELETE /playlists/{playlistId}/tracks`

Removes every occurrence of the given tracks from the playlist. Ids that aren't in the playlist are skipped. Used for TMM's Mirror Syncing.

```json
// Request
{ "trackIds": ["j9a…01"] }
// 200 OK
{ "succeed": true }
```

Errors: `400 invalid_request`, `404 playlist_not_found`.

#### DeletePlaylists: `DELETE /playlists`

Deletes playlists and their track lists. Used for TMM's Music Library Organizer. If any id is unknown or belongs to someone else, nothing is deleted. A deleted playlist that was on the venue's schedule leaves that schedule slot empty.

```json
// Request
{ "playlistIds": ["k57f2m9q8rds3w1x0v6ntc4bha7yz9e2"] }
// 200 OK
{ "succeed": true }
```

Errors: `400 invalid_request`, `404 playlist_not_found`.

### 5.2 Favourites

Favourite tracks are the venue's "loved" tracks in Lobby Lounge. A venue can also **block** a track, which stops it playing. TMM never changes a block. Adding a blocked track to favourites returns its existing id and leaves it blocked, and deleting favourites never removes a block.

#### AddTracksToFavoritesTracks: `POST /favorites/tracks`

```json
// Request
{ "trackIds": ["j9a…01", "j9a…02"], "added_times": [1709285400000, 1709371800000] }
// 200 OK
{ "addItemIds": ["r4d…10", "r4d…11"] }
```

Errors: `400 invalid_request`, `404 track_not_found`, `409 favorites_full`.

#### DeleteTracksFromFavoritesTracks: `DELETE /favorites/tracks`

Removes loved tracks. Unknown ids and tracks that aren't loved are skipped.

```json
// Request
{ "trackIds": ["j9a…01"] }
// 200 OK
{ "succeed": true }
```

Errors: `400 invalid_request`.

#### AddArtistsToFavoritesArtists: `POST /favorites/artists`

Artist ids come from `search?type=artist`.

```json
// Request
{ "artistIds": ["TmluYSBMdW5l"], "added_times": ["2024-01-05T00:00:00Z"] }
// 200 OK
{ "addItemIds": ["p8e…20"] }
```

Errors: `400 invalid_request`, `404 artist_not_found`, `409 favorites_full`.

#### AddAlbumsToFavoritesAlbums: `POST /favorites/albums`

Album ids come from `search?type=album`.

```json
// Request
{ "albumIds": ["TmluYSBMdW5lAEJsdWUgSG91cg"] }
// 200 OK
{ "addItemIds": ["p8e…21"] }
```

Errors: `400 invalid_request`, `404 album_not_found`, `409 favorites_full`.

#### GetFavoriteCounts: `GET /favorites/counts`

```json
// 200 OK
{ "tracksCount": 128, "albumsCount": 6, "artistsCount": 14 }
```

### 5.3 Catalogue lookup

#### Search: `GET /search?q={query}&type={track|artist|album}`

| Param | Required | Rules |
|---|---|---|
| `q` (alias `query`) | yes | Trimmed, first 200 characters used |
| `type` | no | `track` (default), `artist` or `album` |

Full-text, relevance-ordered and case-insensitive. Returns up to 20 results; there's no pagination. Searching by artist or album returns one row per artist or album, not per track.

```json
// type=track
{ "results": [ { "id": "j9a…01", "name": "Morning Light", "artists": ["Nina Lune"], "duration": 214, "isrc": "USRC17607839" } ] }
// type=artist
{ "results": [ { "id": "TmluYSBMdW5l", "name": "Nina Lune" } ] }
// type=album
{ "results": [ { "id": "TmluYSBMdW5lAEJsdWUgSG91cg", "name": "Blue Hour", "artists": ["Nina Lune"], "trackCount": 9, "upc": "886443927087" } ] }
```

| Spec field | Our field |
|---|---|
| Track_id / Track_name / List of artists names / Track_duration / ISRC | `id` / `name` / `artists` / `duration` (seconds, or `null` if unknown) / `isrc` (`null` if unknown) |
| Artist id / Artist name | `id` / `name` |
| Album id / Album name / List of artists names / Number of tracks / UPC | `id` / `name` / `artists` / `trackCount` / `upc` (`null` if unknown) |

Errors: `400 invalid_request` (empty `q`, or an unknown `type`).

#### GetTrackIdByISRC and GetTrackIdByISRCAndAlbumName: `GET /tracks/by-isrc?isrc={isrc}&album_name={name}`

`isrc` is required (hyphens allowed) and `album_name` is optional. Returns one track in the same shape as a `search` track result, or `404 track_not_found` when there's no verified match; then fall back to `search`. See §9 for how matching works.

#### GetAlbumIdByUPC: `GET /albums/by-upc?upc={upc}`

`upc` is required (12–14 digits). Returns one album in the same shape as a `search` album result, or `404 album_not_found`. See §9.

---

## 6. Data models

Full schemas are in `tmm-openapi.yaml` under `components.schemas`.

**PlaylistSummary**, returned by `GET /playlists`

| Field | Type | Notes |
|---|---|---|
| `playlistId` | string | Stable for the playlist's lifetime |
| `name` | string | 1–80 characters |
| `description` | string | `""` when there's none; up to 300 characters |
| `isPublic` | boolean | |
| `trackCount` | integer | Entries in the playlist (0–5,000) |

**TrackResult**, from `search?type=track`

| Field | Type | Notes |
|---|---|---|
| `id` | string | Pass to the playlist and favourite endpoints |
| `name` | string | Track title |
| `artists` | string[] | One name, or empty if unknown |
| `duration` | number \| null | Seconds |
| `isrc` | string \| null | ISRC, when we know it |

**ArtistResult**, from `search?type=artist`: `id` (string, opaque) and `name` (string).

**AlbumResult**, from `search?type=album`: `id` (string, opaque), `name` (string), `artists` (string[]), `trackCount` (integer, distinct songs) and `upc` (string or `null`, the album's UPC/EAN when we know it).

**Error**: `{ "error": { "code": string, "message": string } }`. The codes are listed in §4.

---

## 7. Client examples

Each example covers the full flow: match tracks, create the playlist, then add tracks in batches of 100. It retries only on a 5xx error, and never retries a create (§3).

### JavaScript / TypeScript (Node 18+, `fetch`)

```js
const BASE = process.env.LL_BASE_URL; // https://<deployment>.convex.site/tmm/v1
const KEY = process.env.LL_KEY;       // ll_…

class LobbyLoungeError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function call(method, path, body, { retry = true } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(BASE + path, {
      method,
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (res.ok) return data;
    if (retry && res.status >= 500 && attempt < 3) {
      await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
      continue;
    }
    throw new LobbyLoungeError(res.status, data?.error?.code ?? "unknown", data?.error?.message ?? res.statusText);
  }
}

/** Best catalogue match for a source track, or null. Durations within 3 s count as the same recording. */
async function matchTrack({ title, artist, durationSec }) {
  const { results } = await call("GET", `/search?q=${encodeURIComponent(title)}&type=track`);
  const hit = results.find(
    (t) =>
      t.artists.some((a) => a.toLowerCase() === artist.toLowerCase()) &&
      (t.duration == null || durationSec == null || Math.abs(t.duration - durationSec) <= 3),
  );
  return hit ? hit.id : null;
}

async function importPlaylist(name, sourceTracks) {
  const matched = [];
  for (const t of sourceTracks) {
    const id = await matchTrack(t);
    if (id) matched.push(id); // only send matched ids: one unknown id fails the whole batch
  }
  const { playlistId } = await call("POST", "/playlists", { name }, { retry: false });
  for (let i = 0; i < matched.length; i += 100) {
    await call("POST", `/playlists/${encodeURIComponent(playlistId)}/tracks`, { trackIds: matched.slice(i, i + 100) });
  }
  return { playlistId, matched: matched.length, missing: sourceTracks.length - matched.length };
}
```

### Python 3 (`requests`)

```python
import os
import time

import requests

BASE = os.environ["LL_BASE_URL"]  # https://<deployment>.convex.site/tmm/v1
KEY = os.environ["LL_KEY"]        # ll_…
session = requests.Session()
session.headers["Authorization"] = f"Bearer {KEY}"


class LobbyLoungeError(Exception):
    def __init__(self, status, code, message):
        super().__init__(message)
        self.status, self.code = status, code


def call(method, path, body=None, params=None, retry=True):
    for attempt in range(4):
        res = session.request(method, BASE + path, json=body, params=params, timeout=30)
        try:
            data = res.json()
        except ValueError:
            data = None
        if res.ok:
            return data
        if retry and res.status_code >= 500 and attempt < 3:
            time.sleep(0.5 * 2 ** attempt)
            continue
        err = (data or {}).get("error", {})
        raise LobbyLoungeError(res.status_code, err.get("code", "unknown"), err.get("message", res.reason))


def match_track(title, artist, duration_sec=None):
    """Best catalogue match for a source track, or None."""
    results = call("GET", "/search", params={"q": title, "type": "track"})["results"]
    for t in results:
        same_artist = any(a.lower() == artist.lower() for a in t["artists"])
        same_length = t["duration"] is None or duration_sec is None or abs(t["duration"] - duration_sec) <= 3
        if same_artist and same_length:
            return t["id"]
    return None


def import_playlist(name, source_tracks):
    matched = [i for i in (match_track(**t) for t in source_tracks) if i]
    playlist_id = call("POST", "/playlists", {"name": name}, retry=False)["playlistId"]
    for start in range(0, len(matched), 100):
        call("POST", f"/playlists/{playlist_id}/tracks", {"trackIds": matched[start:start + 100]})
    return {"playlistId": playlist_id, "matched": len(matched), "missing": len(source_tracks) - len(matched)}
```

`source_tracks` items look like `{"title": "Morning Light", "artist": "Nina Lune", "duration_sec": 214}`.

---

## 8. Tools

- **Swagger UI:** `https://<deployment>.convex.site/tmm/v1/docs` renders this spec interactively (staging: `https://third-mink-712.convex.site/tmm/v1/docs`). Click **Authorize** to paste a key, then **Try it out** to call that deployment. The raw spec is at `/tmm/v1/openapi.yaml`.
- **Browser clients:** the API sends `Access-Control-Allow-Origin: *` and answers CORS preflights, so browser-based tools can call it from any origin.
- **OpenAPI 3:** `tmm-openapi.yaml` describes every route, schema and error. In Postman, choose **Import**, then the file. Set the `deployment` server variable, and set the bearer key as the collection's auth.
- **SDKs:** none. The API is plain JSON over HTTPS, and the examples in §7 are the reference client.
- **Sandbox:** ask Lobby Lounge for a key on a test venue. Writes made with that key affect only that venue.

---

## 9. Catalogue notes for matching

- Lobby Lounge plays a licensed, royalty-free catalogue (sourced from Jamendo), not the major-label catalogue. Most tracks from consumer services won't have a match, so expect high "not found" rates and say so in the import report.
- Some catalogue tracks carry an ISRC and some albums a UPC (returned as `isrc` / `upc`, `null` when unknown); most Jamendo music has none. `by-isrc` and `by-upc` check those first. Otherwise they look the code up on MusicBrainz, then match on title and artist (and duration within ±3 s for tracks). A matching Jamendo track that isn't in the catalogue yet is added. They never return a "closest" guess: when they 404, match by `search?type=track` on the track title and compare artist and duration.
- Lookups are cached on our side, so repeating one is cheap. A miss caused by MusicBrainz being busy isn't cached; retrying later can succeed.
- The same song can appear under more than one track id, because it can be listed in several curated playlists. Any of them is a valid match.
- No endpoint returns audio or stream URLs.

---

## 10. Spec coverage

| TMM method | Status |
|---|---|
| CreatePlaylist, AddTracksToPlaylist, GetUserPlaylists | ✅ |
| AddTracksToFavoritesTracks, AddArtistsToFavoritesArtists, AddAlbumsToFavoritesAlbums, GetFavoriteCounts | ✅ |
| Search (track, artist, album) | ✅ |
| GetTrackIdByISRC, GetTrackIdByISRCAndAlbumName, GetAlbumIdByUPC | ✅ best-effort, via MusicBrainz (§9) |
| DeleteTrackFromPlaylist, DeleteTracksFromFavoritesTracks (Mirror Syncing) | ✅ |
| DeletePlaylists (Music Library Organizer) | ✅ |
| Auto-Login | ⏳ waiting on TMM's partner endpoint and credentials |

---

## 11. Changelog

| Date | Change |
|---|---|
| 2026-11-30 | v1: first release covering every method in the TMM Integration Requirements Specification |
