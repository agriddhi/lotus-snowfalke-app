import { describe, expect, it } from "vitest";
import {
  buildHabit,
  completionsInLastNDays,
  datesLastNDays,
  isCompletedOn,
  parseDateKey,
  parseHabits,
  serializeHabits,
  toggleHabitCompletion,
  validateHabitName,
} from "./habits";

const NOW = "2026-12-16T10:00:00.000Z";

describe("habit validation + build", () => {
  it("requires a short non-empty name", () => {
    expect(validateHabitName("   ")).toMatch(/short name/);
    expect(validateHabitName("x".repeat(81))).toMatch(/80/);
    expect(validateHabitName(" Read 20m ")).toBeNull();
  });

  it("builds trimmed with no completions", () => {
    expect(buildHabit("h1", "  Drink water ", NOW)).toEqual({
      id: "h1",
      name: "Drink water",
      createdAt: NOW,
      completions: [],
    });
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
