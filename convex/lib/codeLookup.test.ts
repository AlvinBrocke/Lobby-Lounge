import { describe, expect, it } from "vitest";
import { cleanIsrc, cleanUpc, isTrackMatch, normalize, pickIsrc, pickUpc, sameArtist } from "./codeLookup";

describe("codeLookup helpers", () => {
  it("cleans codes", () => {
    expect(cleanIsrc("us-rc1-76-07839")).toBe("USRC17607839");
    expect(cleanIsrc("USRC1760783")).toBeNull();
    expect(cleanUpc("886443927087")).toBe("886443927087");
    expect(cleanUpc("88644392708x")).toBeNull();
  });

  it("normalizes titles", () => {
    expect(normalize("Café del Mar (feat. Someone)")).toBe("cafe del mar");
    expect(normalize("Rock & Roll!")).toBe("rock and roll");
    expect(normalize("夜に駆ける")).toBe("夜に駆ける");
  });

  it("matches artists on whole words only", () => {
    expect(sameArtist("Nina Lune", "Nina Lune & Kai")).toBe(true);
    expect(sameArtist("Nina", "Ninapolis")).toBe(false);
    expect(sameArtist("", "Nina")).toBe(false);
  });

  it("requires title, artist and duration within 3 s", () => {
    const t = { title: "Velvet Road", artist: "Kai Moreno", durationSec: 241 };
    expect(isTrackMatch({ name: "velvet road", artist: "Kai Moreno", duration: 243 }, t)).toBe(true);
    expect(isTrackMatch({ name: "Velvet Road", artist: "Kai Moreno", duration: 250 }, t)).toBe(false);
    expect(isTrackMatch({ name: "Velvet Road", artist: "Kai Moreno" }, { ...t, durationSec: null })).toBe(true);
  });

  it("picks an ISRC only when matching recordings agree on one", () => {
    const track = { name: "Velvet Road", artist: "Kai Moreno", duration: 241 };
    const rec = (isrcs: string[], length: number | null = 242000, title = "Velvet Road") => ({
      title,
      artist: "Kai Moreno",
      durationSec: length && length / 1000,
      isrcs,
    });
    expect(pickIsrc(track, [rec(["us-rc1-76-07839"]), rec([])])).toBe("USRC17607839");
    expect(pickIsrc(track, [rec(["USRC17607839"]), rec(["GBCEE0700025"])])).toBeNull(); // ambiguous
    expect(pickIsrc(track, [rec(["USRC17607839"], null)])).toBeNull(); // no length
    expect(pickIsrc(track, [rec(["USRC17607839"], 300000)])).toBeNull(); // other version
    expect(pickIsrc(track, [rec(["USRC17607839"], 242000, "Velvet Road (Remix)")])).toBeNull();
  });

  it("picks a UPC only when matching releases agree on one", () => {
    const target = { album: "Night Drive", artist: "Kai Moreno" };
    const rel = (upc: string | null, album = "Night Drive", artist = "Kai Moreno") => ({ album, artist, upc });
    expect(pickUpc(target, [rel("886443927087"), rel(null), rel("886443927087")])).toBe("886443927087");
    expect(pickUpc(target, [rel("886443927087"), rel("724384960650")])).toBeNull(); // ambiguous
    expect(pickUpc(target, [rel("886443927087", "Day Drive")])).toBeNull();
    expect(pickUpc(target, [rel("886443927087", "Night Drive", "Someone Else")])).toBeNull();
    expect(pickUpc(target, [rel("88644392708x"), rel("724384960650")])).toBe("724384960650"); // malformed ignored
  });
});
