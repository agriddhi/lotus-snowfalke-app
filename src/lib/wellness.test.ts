import { describe, expect, it } from "vitest";
import { buildDailyCheckIn } from "./check-in";
import {
  parseSleepEntries,
  serializeSleepEntries,
  summarizeMoodEnergy,
  summarizeSleep,
  upsertSleepEntry,
  validateSleepEntry,
  type SleepEntry,
} from "./wellness";

const entry = (date: string, sleepHours: number | null, quality: number | null = null, note = ""): SleepEntry => ({
  date,
  sleepHours,
  quality,
  note,
});

describe("sleep validation + upsert", () => {
  it("validates date/hours/quality/note and requires something recorded", () => {
    expect(validateSleepEntry({ date: "2026-12-16", sleepHours: 7.5, quality: 4, note: "" })).toBeNull();
    expect(validateSleepEntry({ date: "2026-02-31", sleepHours: 7, quality: null, note: "" })).toMatch(/valid date/);
    expect(validateSleepEntry({ date: "2026-12-16", sleepHours: 25, quality: null, note: "" })).toMatch(/0 and 24/);
    expect(validateSleepEntry({ date: "2026-12-16", sleepHours: null, quality: 6, note: "" })).toMatch(/1 to 5/);
    expect(validateSleepEntry({ date: "2026-12-16", sleepHours: null, quality: null, note: "  " })).toMatch(/first/);
  });

  it("upserts by date, newest first", () => {
    const once = upsertSleepEntry([], entry("2026-12-16", 7));
    const twice = upsertSleepEntry(once, entry("2026-12-16", 8, 3, "Better"));
    expect(twice).toEqual([entry("2026-12-16", 8, 3, "Better")]);
  });
});

describe("sleep storage + summaries", () => {
  it("round-trips and defaults missing fields; drops invalid rows", () => {
    const good = entry("2026-12-16", 7.5, 4, "ok");
    expect(parseSleepEntries(serializeSleepEntries([good]))).toEqual([good]);
    const raw = JSON.stringify({
      kind: "lotus-wellness",
      version: 1,
      entries: [good, { date: "2026-12-15" }, { date: "bad", sleepHours: 99 }],
    });
    expect(parseSleepEntries(raw)).toEqual([
      good,
      entry("2026-12-15", null, null, ""),
    ]);
    expect(parseSleepEntries(null)).toEqual([]);
    expect(parseSleepEntries("nope")).toEqual([]);
  });

  it("averages sleep hours inside the window only", () => {
    const entries = [
      entry("2026-12-16", 8),
      entry("2026-12-15", 6),
      entry("2026-12-01", 10),
      entry("2026-12-14", null, 3, "note only"),
    ];
    expect(summarizeSleep(entries, "2026-12-16", 7)).toEqual({ count: 3, avgHours: 7 });
    expect(summarizeSleep(entries, "2026-12-16", 28).avgHours).toBeCloseTo(8);
  });

  it("summarizes mood counts + average energy from check-ins", () => {
    const checkIns = {
      "2026-12-16": buildDailyCheckIn("2026-12-16", { mood: "calm", energy: 4, kindStep: "", note: "" }),
      "2026-12-15": buildDailyCheckIn("2026-12-15", { mood: "calm", energy: 2, kindStep: "", note: "" }),
      "2026-12-01": buildDailyCheckIn("2026-12-01", { mood: "sad", energy: 1, kindStep: "", note: "" }),
    };
    expect(summarizeMoodEnergy(checkIns, "2026-12-16", 7)).toEqual({
      count: 2,
      avgEnergy: 3,
      moodCounts: { calm: 2 },
    });
  });
});
