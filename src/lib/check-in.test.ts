import { describe, expect, it } from "vitest";
import {
  buildDailyCheckIn,
  checkInDateKey,
  parseCheckIns,
  serializeCheckIns,
  validateDailyCheckIn,
  type CheckInDraft,
} from "./check-in";

const validDraft: CheckInDraft = {
  mood: "calm",
  energy: 3,
  kindStep: "  Drink water  ",
  note: "  Slow morning. ",
};

describe("daily check-in validation", () => {
  it("accepts a complete draft", () => {
    expect(validateDailyCheckIn(validDraft)).toBeNull();
  });

  it("requires a mood and integer energy 1-5", () => {
    expect(validateDailyCheckIn({ ...validDraft, mood: null })).toMatch(/feeling/);
    expect(validateDailyCheckIn({ ...validDraft, energy: null })).toMatch(/energy/);
    expect(validateDailyCheckIn({ ...validDraft, energy: 0 })).toMatch(/energy/);
    expect(validateDailyCheckIn({ ...validDraft, energy: 6 })).toMatch(/energy/);
    expect(validateDailyCheckIn({ ...validDraft, energy: 2.5 })).toMatch(/energy/);
  });

  it("caps free-text lengths", () => {
    expect(
      validateDailyCheckIn({ ...validDraft, kindStep: "x".repeat(121) }),
    ).toMatch(/120/);
    expect(validateDailyCheckIn({ ...validDraft, note: "x".repeat(1001) })).toMatch(
      /1000/,
    );
  });
});

describe("daily check-in build + storage", () => {
  it("uses the local calendar date without UTC shifting", () => {
    expect(checkInDateKey(new Date(2026, 11, 16, 23, 59))).toBe("2026-12-16");
    expect(checkInDateKey(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
  });

  it("trims text when building an entry", () => {
    expect(buildDailyCheckIn("2026-12-16", validDraft)).toEqual({
      date: "2026-12-16",
      mood: "calm",
      energy: 3,
      kindStep: "Drink water",
      note: "Slow morning.",
    });
  });

  it("round-trips serialize/parse", () => {
    const entries = { "2026-12-16": buildDailyCheckIn("2026-12-16", validDraft) };
    expect(parseCheckIns(serializeCheckIns(entries))).toEqual(entries);
  });

  it("returns {} for missing, corrupt, or foreign data without throwing", () => {
    expect(parseCheckIns(null)).toEqual({});
    expect(parseCheckIns("not json")).toEqual({});
    expect(parseCheckIns(JSON.stringify({ kind: "other", version: 1, entries: {} }))).toEqual(
      {},
    );
  });

  it("drops invalid entries but keeps valid ones", () => {
    const good = buildDailyCheckIn("2026-12-16", validDraft);
    const raw = JSON.stringify({
      kind: "lotus-checkin",
      version: 1,
      entries: {
        "2026-12-16": good,
        "2026-12-15": { ...good, date: "2026-12-15", mood: "angry" },
        "2026-12-14": { ...good, date: "2026-12-14", energy: 9 },
        "2026-12-13": { ...good, date: "wrong-key" },
      },
    });
    expect(parseCheckIns(raw)).toEqual({ "2026-12-16": good });
  });
});
