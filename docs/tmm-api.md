# Lobby Lounge Partner API — TuneMyMusic integration

**Version:** v1 · **Last updated:** 2026-11-30 · **Machine-readable spec:** [`tmm-openapi.yaml`](./tmm-openapi.yaml) (imports into Postman or Insomnia)

This API lets TuneMyMusic (TMM) move a user's library into a Lobby Lounge venue. It implements every method in TMM's *Integration Requirements Specification*. Lobby Lounge is background music for businesses, and each account is a **venue** with its own playlists and favourites.

| | |
|---|---|
| Base URL | `https://<deployment>.convex.site/tmm/v1` (Lobby Lounge sends the production host separately) |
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

# 1. Find the track in our catalogue (there's no ISRC; see §6)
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

**Idempotent adds.** Adding a track, artist or album that's already present doesn't duplicate it. The response returns the existing item's id in that position, so retrying a request after a timeout is safe.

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
| 404 | `track_not_found` | A track id in the batch isn't in the catalogue; every ISRC lookup | Drop that id, or match through `search` |
| 404 | `artist_not_found` / `album_not_found` | An artist or album id isn't in the catalogue; every UPC lookup | Drop that id |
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
{ "results": [ { "id": "j9a…01", "name": "Morning Light", "artists": ["Nina Lune"], "duration": 214 } ] }
// type=artist
{ "results": [ { "id": "TmluYSBMdW5l", "name": "Nina Lune" } ] }
// type=album
{ "results": [ { "id": "TmluYSBMdW5lAEJsdWUgSG91cg", "name": "Blue Hour", "artists": ["Nina Lune"], "trackCount": 9 } ] }
```

| Spec field | Our field |
|---|---|
| Track_id / Track_name / List of artists names / Track_duration | `id` / `name` / `artists` / `duration` (seconds, or `null` if unknown) |
| Artist id / Artist name | `id` / `name` |
| Album id / Album name / List of artists names / Number of tracks | `id` / `name` / `artists` / `trackCount` |

Errors: `400 invalid_request` (empty `q`, or an unknown `type`).

#### GetTrackIdByISRC and GetTrackIdByISRCAndAlbumName: `GET /tracks/by-isrc?isrc={isrc}&album_name={name}`

`isrc` is required and `album_name` is optional. This endpoint **always returns `404 track_not_found`** (see §6). Fall back to `search`.

#### GetAlbumIdByUPC: `GET /albums/by-upc?upc={upc}`

`upc` is required. This endpoint **always returns `404 album_not_found`** (see §6).

---

## 6. Catalogue notes for matching

- Lobby Lounge plays a licensed, royalty-free catalogue (sourced from Jamendo), not the major-label catalogue. Most tracks from consumer services won't have a match, so expect high "not found" rates and say so in the import report.
- The catalogue carries **no ISRC or UPC codes**. Match by `search?type=track` on the track title, then compare artist and duration.
- The same song can appear under more than one track id, because it can be listed in several curated playlists. Any of them is a valid match.
- No endpoint returns audio or stream URLs.

---

## 7. Spec coverage

| TMM method | Status |
|---|---|
| CreatePlaylist, AddTracksToPlaylist, GetUserPlaylists | ✅ |
| AddTracksToFavoritesTracks, AddArtistsToFavoritesArtists, AddAlbumsToFavoritesAlbums, GetFavoriteCounts | ✅ |
| Search (track, artist, album) | ✅ |
| GetTrackIdByISRC, GetTrackIdByISRCAndAlbumName, GetAlbumIdByUPC | ✅ implemented, but always 404 (no codes in the catalogue) |
| DeleteTrackFromPlaylist, DeleteTracksFromFavoritesTracks (Mirror Syncing) | ✅ |
| DeletePlaylists (Music Library Organizer) | ✅ |
| Auto-Login | ⏳ waiting on TMM's partner endpoint and credentials |

---

## 8. Changelog

| Date | Change |
|---|---|
| 2026-11-30 | v1: first release covering every method in the TMM Integration Requirements Specification |
