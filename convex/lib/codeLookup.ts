/** Pure helpers for matching ISRC/UPC metadata to catalogue tracks (convex/codeLookup.ts). */
import { v, type Infer } from "convex/values";

/** Where a stored code came from (`tracks.isrcSource` / `upcSource`). */
export const codeSource = v.union(v.literal("musicbrainz"), v.literal("deezer"));
export type CodeSource = Infer<typeof codeSource>;

/** 12-character ISRC (hyphens/spaces allowed on input), or null if malformed. */
export function cleanIsrc(raw: string): string | null {
  const isrc = raw.replace(/[-\s]/g, "").toUpperCase();
  return /^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(isrc) ? isrc : null;
}

/** UPC-A / EAN-13 / GTIN-14 barcode, or null if malformed. */
export function cleanUpc(raw: string): string | null {
  const upc = raw.replace(/[-\s]/g, "");
  return /^\d{12,14}$/.test(upc) ? upc : null;
}

/** Case-, accent- and punctuation-insensitive form; drops "(feat. …)". Keeps non-Latin letters. */
export function normalize(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[([](feat|ft)\.?\s[^)\]]*[)\]]/g, " ")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Same artist, or one credit contains the other as whole words ("Nina Lune" vs "Nina Lune & Kai"). */
export function sameArtist(a: string | undefined, b: string | undefined): boolean {
  const x = normalize(a ?? "");
  const y = normalize(b ?? "");
  if (!x || !y) return false;
  return x === y || ` ${x} `.includes(` ${y} `) || ` ${y} `.includes(` ${x} `);
}

export interface TrackTarget {
  title: string;
  artist: string;
  durationSec: number | null;
}

/** Title and artist must agree; duration too (±3 s) when both sides know it. Never "closest wins". */
export function isTrackMatch(c: { name: string; artist?: string; duration?: number | null }, t: TrackTarget): boolean {
  const title = normalize(t.title);
  return (
    !!title &&
    normalize(c.name) === title &&
    sameArtist(c.artist, t.artist) &&
    (t.durationSec == null || c.duration == null || Math.abs(c.duration - t.durationSec) <= 3)
  );
}

export interface AlbumTarget {
  album: string;
  artist: string;
}

export function isAlbumMatch(c: { album?: string; artist?: string }, t: AlbumTarget): boolean {
  const album = normalize(t.album);
  return !!album && normalize(c.album ?? "") === album && sameArtist(c.artist, t.artist);
}

/** MusicBrainz artist-credit → display string ("Daryl Hall & John Oates"). */
export function creditName(credit: { name: string; joinphrase?: string }[] | undefined): string {
  return (credit ?? []).map((c) => c.name + (c.joinphrase ?? "")).join("").trim();
}

/** A recording from MusicBrainz or Deezer, reduced to what `pickIsrc` compares. */
export interface IsrcCandidate extends TrackTarget {
  isrcs: string[];
}

/**
 * The ISRC for one of our tracks: the single code shared by every candidate that matches it,
 * or null when none match or they disagree. Stricter than the partner lookup: a candidate
 * without a duration can't vouch for a code.
 */
export function pickIsrc(track: { name: string; artist?: string; duration?: number | null }, candidates: IsrcCandidate[]): string | null {
  const codes = new Set<string>();
  for (const c of candidates) {
    if (c.durationSec == null || !isTrackMatch(track, c)) continue;
    for (const raw of c.isrcs) {
      const code = cleanIsrc(raw);
      if (code) codes.add(code);
    }
  }
  return codes.size === 1 ? [...codes][0] : null;
}

/** A release from MusicBrainz or Deezer, reduced to what `pickUpc` compares. */
export interface UpcCandidate extends AlbumTarget {
  upc: string | null;
}

/** The single barcode shared by every candidate that matches the album, or null (no match, or they disagree). */
export function pickUpc(target: AlbumTarget, candidates: UpcCandidate[]): string | null {
  const codes = new Set<string>();
  for (const c of candidates) {
    const code = c.upc && isAlbumMatch({ album: c.album, artist: c.artist }, target) ? cleanUpc(c.upc) : null;
    if (code) codes.add(code);
  }
  return codes.size === 1 ? [...codes][0] : null;
}
