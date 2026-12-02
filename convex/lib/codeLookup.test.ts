import { describe, expect, it } from "vitest";
import { cleanIsrc, cleanUpc, isTrackMatch, normalize, sameArtist } from "./codeLookup";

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
});
