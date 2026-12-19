import { describe, expect, it } from "vitest";
import {
  EMPTY_PET,
  createPet,
  parsePet,
  petMoodLabel,
  recordFeed,
  recordInteract,
  renamePet,
  serializePet,
  validatePetName,
} from "./pet";

const TODAY = "2026-12-16";

describe("pet naming", () => {
  it("requires a short name", () => {
    expect(validatePetName("   ")).toMatch(/short name/);
    expect(validatePetName("x".repeat(31))).toMatch(/30/);
    expect(validatePetName(" Mochi ")).toBeNull();
  });

  it("create and rename trim the name", () => {
    expect(createPet("  Mochi ").name).toBe("Mochi");
    expect(renamePet(createPet("Mochi"), "  Biscuit ").name).toBe("Biscuit");
  });
});

describe("pet interactions", () => {
  it("interact counts up and stamps today; feed counts treats", () => {
    const named = createPet("Mochi");
    const petted = recordInteract(named, TODAY);
    expect(petted.petsGiven).toBe(1);
    expect(petted.lastInteractDate).toBe(TODAY);
    expect(recordFeed(petted).treatsGiven).toBe(1);
    // original state untouched (pure transitions)
    expect(named.petsGiven).toBe(0);
  });

  it("mood is kind at every activity level — never sad or lonely", () => {
    const pet = createPet("Mochi");
    expect(petMoodLabel(pet, TODAY, 0)).toBe("Resting peacefully");
    expect(petMoodLabel(pet, TODAY, 1)).toBe("Happy ♡");
    expect(petMoodLabel(pet, TODAY, 3)).toBe("Delighted ♡");
    expect(petMoodLabel(recordInteract(pet, TODAY), TODAY, 0)).toBe("Happy ♡");
    for (const label of [
      petMoodLabel(pet, TODAY, 0),
      petMoodLabel(pet, TODAY, 1),
      petMoodLabel(pet, TODAY, 9),
    ]) {
      expect(label.toLowerCase()).not.toMatch(/sad|lonely|miss|angry|hungry|guilt/);
    }
  });
});

describe("pet storage", () => {
  it("round-trips a named pet", () => {
    const pet = recordFeed(recordInteract(createPet("Mochi"), TODAY));
    expect(parsePet(serializePet(pet))).toEqual(pet);
  });

  it("falls back to EMPTY_PET for missing/corrupt/foreign data", () => {
    expect(parsePet(null)).toEqual(EMPTY_PET);
    expect(parsePet("nope")).toEqual(EMPTY_PET);
    expect(parsePet(JSON.stringify({ kind: "other", version: 1, pet: {} }))).toEqual(
      EMPTY_PET,
    );
  });

  it("defaults customization to free items and sanitizes unknown ids", () => {
    expect(createPet("Mochi")).toMatchObject({
      outfitId: "none",
      backgroundId: "meadow",
      decorationId: "none",
      roomObjectId: "none",
    });
    const raw = JSON.stringify({
      kind: "lotus-pet",
      version: 1,
      pet: {
        name: "Mochi",
        petsGiven: 1,
        treatsGiven: 0,
        lastInteractDate: null,
        outfitId: "spring-sweater",
        backgroundId: "bogus-place",
        decorationId: "plant", // room object in the wall slot -> default
        roomObjectId: "bookshelf",
      },
    });
    const parsed = parsePet(raw);
    expect(parsed.outfitId).toBe("spring-sweater");
    expect(parsed.backgroundId).toBe("meadow");
    expect(parsed.decorationId).toBe("none");
    expect(parsed.roomObjectId).toBe("bookshelf");
  });

  it("sanitizes bad counts, overlong names, and bad dates", () => {
    const raw = JSON.stringify({
      kind: "lotus-pet",
      version: 1,
      pet: {
        name: "x".repeat(40),
        petsGiven: -3,
        treatsGiven: 2.5,
        lastInteractDate: "not-a-date",
      },
    });
    expect(parsePet(raw)).toEqual(EMPTY_PET);
  });
});
