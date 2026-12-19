import { describe, expect, it } from "vitest";
import {
  cycleLengths,
  parseRhythmStore,
  serializeRhythmStore,
  upsertRhythmEntry,
  validatePeriodEntry,
  validateRhythmEntry,
  weekdayAverages,
  type RhythmEntry,
} from "./rhythm";

const row = (date: string, patch: Partial<RhythmEntry> = {}): RhythmEntry => ({
  date,
  energy: null,
  mood: null,
  focus: null,
  social: null,
  sleepHours: null,
  note: "",
  ...patch,
});

describe("rhythm validation + upsert", () => {
  it("requires at least one recorded signal", () => {
    expect(validateRhythmEntry(row("2026-12-16"))).toMatch(/at least one/);
    expect(validateRhythmEntry(row("2026-12-16", { energy: 3 }))).toBeNull();
    expect(validateRhythmEntry(row("2026-12-16", { energy: 6 }))).toMatch(/1 to 5/);
    expect(validateRhythmEntry(row("bad-date", { energy: 3 }))).toMatch(/valid date/);
    expect(validateRhythmEntry(row("2026-12-16", { sleepHours: 25 }))).toMatch(/0 and 24/);
  });

  it("upserts by date newest first", () => {
    const once = upsertRhythmEntry([], row("2026-12-16", { energy: 2 }));
    const twice = upsertRhythmEntry(once, row("2026-12-16", { energy: 4 }));
    expect(twice).toEqual([row("2026-12-16", { energy: 4 })]);
  });
});

describe("weekday averages + cycle lengths", () => {
  it("averages metrics per weekday over the window", () => {
    // 16 Dec 2026 = Wednesday; 9 Dec = Wednesday; 14 Dec = Monday.
    const entries = [
      row("2026-12-16", { energy: 4, mood: 5, focus: 3, social: 2, sleepHours: 8 }),
      row("2026-12-09", { energy: 2, mood: 3, focus: 5, social: 4, sleepHours: 6 }),
      row("2026-12-14", { energy: 5 }),
      row("2026-11-01", { energy: 1 }), // outside 28d window
    ];
    const wed = weekdayAverages(entries, "2026-12-16", 28).find((d) => d.weekday === 3);
    expect(wed).toMatchObject({ label: "Wed", count: 2, energy: 3, mood: 4, focus: 4, social: 3, sleepHours: 7 });
    const mon = weekdayAverages(entries, "2026-12-16", 28).find((d) => d.weekday === 1);
    expect(mon).toMatchObject({ count: 1, energy: 5, mood: null });
  });

  it("cycle lengths are plain differences between recorded starts", () => {
    expect(
      cycleLengths([
        { id: "p2", startDate: "2026-12-14", note: "" },
        { id: "p1", startDate: "2026-11-16", note: "" },
        { id: "p3", startDate: "2027-01-13", note: "" },
      ]),
    ).toEqual([28, 30]);
    expect(validatePeriodEntry({ startDate: "2026-02-31", note: "" })).toMatch(/valid/);
    expect(validatePeriodEntry({ startDate: "2026-12-01", note: "" })).toBeNull();
  });
});

describe("rhythm store storage", () => {
  it("round-trips entries + period opt-in separately", () => {
    const store = {
      entries: [row("2026-12-16", { energy: 3 })],
      periodEnabled: true,
      periodEntries: [{ id: "p1", startDate: "2026-12-01", note: "note" }],
    };
    expect(parseRhythmStore(serializeRhythmStore(store))).toEqual(store);
  });

  it("defaults period tracking OFF and drops invalid rows", () => {
    expect(parseRhythmStore(null)).toEqual({
      entries: [],
      periodEnabled: false,
      periodEntries: [],
    });
    const parsed = parseRhythmStore(
      JSON.stringify({
        kind: "lotus-rhythm",
        version: 1,
        store: {
          entries: [row("2026-12-16", { energy: 9 }), row("2026-12-15", { mood: 4 })],
          periodEntries: [{ id: "x", startDate: "not-a-date", note: "" }],
        },
      }),
    );
    expect(parsed.periodEnabled).toBe(false);
    expect(parsed.entries).toEqual([row("2026-12-15", { mood: 4 })]);
    expect(parsed.periodEntries).toEqual([]);
  });
});
