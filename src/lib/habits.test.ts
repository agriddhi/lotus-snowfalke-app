import { describe, expect, it } from "vitest";
import {
  buildHabit,
  completionsInLastNDays,
  datesLastNDays,
  habitConsistency,
  isCompletedOn,
  isScheduledOn,
  normalizeScheduledDays,
  parseDateKey,
  parseHabits,
  serializeHabits,
  toggleHabitCompletion,
  validateHabitName,
  validateHabitOptions,
} from "./habits";

const NOW = "2026-12-16T10:00:00.000Z";

describe("habit validation + build", () => {
  it("requires a short non-empty name", () => {
    expect(validateHabitName("   ")).toMatch(/short name/);
    expect(validateHabitName("x".repeat(81))).toMatch(/80/);
    expect(validateHabitName(" Read 20m ")).toBeNull();
  });

  it("builds trimmed with defaults and no completions", () => {
    expect(buildHabit("h1", "  Drink water ", NOW)).toEqual({
      id: "h1",
      name: "Drink water",
      category: "personal-care",
      frequency: "daily",
      scheduledDays: [],
      reminderTime: null,
      createdAt: NOW,
      completions: [],
    });
  });

  it("builds with category/frequency/schedule/reminder options", () => {
    const habit = buildHabit("h1", "Read", NOW, {
      category: "learning",
      frequency: "weekly",
      scheduledDays: [3, 1, 1],
      reminderTime: "07:30",
    });
    expect(habit).toMatchObject({
      category: "learning",
      frequency: "weekly",
      scheduledDays: [1, 3],
      reminderTime: "07:30",
    });
    expect(normalizeScheduledDays("weekdays", [])).toEqual([1, 2, 3, 4, 5]);
    expect(normalizeScheduledDays("weekly", [])).toEqual([1]);
    expect(validateHabitOptions({ category: "learning" })).toBeNull();
    expect(validateHabitOptions({ reminderTime: "25:00" })).toMatch(/HH:MM/);
  });

  it("checks scheduled days by frequency (Wed 16 Dec 2026)", () => {
    const daily = buildHabit("h1", "Daily", NOW);
    const weekdays = buildHabit("h2", "Weekdays", NOW, { frequency: "weekdays" });
    const wednesday = buildHabit("h3", "Wed only", NOW, {
      frequency: "weekly",
      scheduledDays: [3],
    });
    const saturday = buildHabit("h4", "Sat only", NOW, {
      frequency: "weekly",
      scheduledDays: [6],
    });
    expect(isScheduledOn(daily, "2026-12-16")).toBe(true);
    expect(isScheduledOn(weekdays, "2026-12-16")).toBe(true); // Wed
    expect(isScheduledOn(weekdays, "2026-12-19")).toBe(false); // Sat
    expect(isScheduledOn(wednesday, "2026-12-16")).toBe(true);
    expect(isScheduledOn(saturday, "2026-12-16")).toBe(false);
  });

  it("consistency counts only scheduled days in the window", () => {
    const weekdays = {
      ...buildHabit("h1", "Weekdays", NOW, { frequency: "weekdays" }),
      // Mon 14 + Tue 15 Dec done; Wed 16 not; weekend completions ignored.
      completions: ["2026-12-14", "2026-12-15", "2026-12-19"],
    };
    const stats = habitConsistency(weekdays, "2026-12-16", 7);
    // Window Dec 10-16: weekdays are Thu11? (Dec 10 2026 = Thursday) count scheduled Thu,Fri,Mon,Tue,Wed = 5
    expect(stats.scheduled).toBe(5);
    expect(stats.done).toBe(2);
    expect(stats.percent).toBe(40);
  });
});

describe("date keys", () => {
  it("rejects malformed and rollover dates", () => {
    expect(parseDateKey("2026-02-31")).toBeNull();
    expect(parseDateKey("16-12-2026")).toBeNull();
    expect(parseDateKey("2026-12-16")?.getDate()).toBe(16);
  });

  it("lists last N days oldest-first across month boundaries", () => {
    expect(datesLastNDays("2026-03-01", 3)).toEqual([
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
    ]);
    expect(datesLastNDays("bogus", 3)).toEqual([]);
    expect(datesLastNDays("2026-12-16", 0)).toEqual([]);
  });
});

describe("completions", () => {
  it("toggles a day on and off without duplicates, staying sorted", () => {
    const habit = buildHabit("h1", "Read", NOW);
    const once = toggleHabitCompletion(habit, "2026-12-16");
    expect(isCompletedOn(once, "2026-12-16")).toBe(true);
    const twice = toggleHabitCompletion(once, "2026-12-16");
    expect(isCompletedOn(twice, "2026-12-16")).toBe(false);
    const earlier = toggleHabitCompletion(once, "2026-12-10");
    expect(earlier.completions).toEqual(["2026-12-10", "2026-12-16"]);
    expect(toggleHabitCompletion(once, "2026-02-31")).toEqual(once);
  });

  it("counts completions inside the window only", () => {
    const habit = {
      ...buildHabit("h1", "Read", NOW),
      completions: ["2026-12-01", "2026-12-15", "2026-12-16"],
    };
    expect(completionsInLastNDays(habit, "2026-12-16", 7)).toBe(2);
  });
});

describe("habit storage", () => {
  it("round-trips and dedupes/sorts completions on parse", () => {
    const habit = {
      ...buildHabit("h1", "Read", NOW),
      completions: ["2026-12-16", "2026-12-10", "2026-12-16"],
    };
    expect(parseHabits(serializeHabits([habit]))).toEqual([
      { ...habit, completions: ["2026-12-10", "2026-12-16"] },
    ]);
  });

  it("legacy habits without M5 fields parse with safe defaults", () => {
    const legacy = parseHabits(
      JSON.stringify({
        kind: "lotus-habits",
        version: 1,
        habits: [
          { id: "old", name: "Legacy", createdAt: NOW, completions: ["2026-12-16"] },
        ],
      }),
    );
    expect(legacy[0]).toMatchObject({
      category: "personal-care",
      frequency: "daily",
      scheduledDays: [],
      reminderTime: null,
    });
  });

  it("returns [] for corrupt/foreign data and drops invalid habits", () => {
    expect(parseHabits(null)).toEqual([]);
    expect(parseHabits("nope")).toEqual([]);
    const good = buildHabit("h1", "Read", NOW);
    const raw = JSON.stringify({
      kind: "lotus-habits",
      version: 1,
      habits: [
        good,
        { ...good, id: "h2", name: "  " },
        { ...good, id: "h3", completions: ["2026-02-31"] },
        { ...good, id: "" },
      ],
    });
    expect(parseHabits(raw)).toEqual([good]);
  });
});
