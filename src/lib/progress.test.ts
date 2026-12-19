import { describe, expect, it } from "vitest";
import { buildDailyCheckIn } from "./check-in";
import { buildHabit, toggleHabitCompletion } from "./habits";
import { buildJournalEntry } from "./journal";
import { createPet, recordFeed } from "./pet";
import {
  activityLast7,
  buildProgressSummary,
  dailyActivityLast7,
  progressMessage,
} from "./progress";

const TODAY = "2026-12-16";
const NOW = "2026-12-16T10:00:00.000Z";

function inputs() {
  const checkIns = {
    "2026-12-16": buildDailyCheckIn(TODAY, {
      mood: "calm",
      energy: 3,
      kindStep: "",
      note: "",
    }),
    "2026-12-10": buildDailyCheckIn("2026-12-10", {
      mood: "happy",
      energy: 4,
      kindStep: "",
      note: "",
    }),
    "2026-11-01": buildDailyCheckIn("2026-11-01", {
      mood: "tired",
      energy: 2,
      kindStep: "",
      note: "",
    }),
  };
  let habit = buildHabit("h1", "Read", NOW);
  habit = toggleHabitCompletion(habit, "2026-12-16");
  habit = toggleHabitCompletion(habit, "2026-12-15");
  habit = toggleHabitCompletion(habit, "2026-11-01");
  const journal = [
    buildJournalEntry("e1", { title: "Today", body: "One." }, new Date(2026, 11, 16, 9).toISOString()),
    buildJournalEntry("e2", { title: "Old", body: "Two." }, new Date(2026, 10, 1, 9).toISOString()),
  ];
  const pet = recordFeed(createPet("Mochi"));
  return { checkIns, habits: [habit], journal, pet, todayKey: TODAY };
}

describe("progress summary", () => {
  it("counts today and last-7-days activity across all local stores", () => {
    const summary = buildProgressSummary(inputs());
    expect(summary.checkInToday?.mood).toBe("calm");
    expect(summary.checkInsLast7).toBe(2); // today + Dec 10; Nov excluded
    expect(summary.habitCount).toBe(1);
    expect(summary.habitCompletionsToday).toBe(1);
    expect(summary.habitCompletionsLast7).toBe(2); // today + Dec 15
    expect(summary.journalTotal).toBe(2);
    expect(summary.journalLast7).toBe(1);
    expect(summary.petName).toBe("Mochi");
    expect(summary.treatsGiven).toBe(1);
    expect(activityLast7(summary)).toBe(2 + 2 + 1);
  });

  it("handles empty stores with a kind fresh-page message, no guilt words", () => {
    const summary = buildProgressSummary({
      checkIns: {},
      habits: [],
      journal: [],
      pet: {
        name: "",
        petsGiven: 0,
        treatsGiven: 0,
        lastInteractDate: null,
        outfitId: "none",
        backgroundId: "meadow",
        decorationId: "none",
        roomObjectId: "none",
      },
      todayKey: TODAY,
    });
    expect(summary.checkInToday).toBeNull();
    expect(activityLast7(summary)).toBe(0);
    const message = progressMessage(summary).toLowerCase();
    expect(message).toContain("fresh page");
    expect(message).not.toMatch(/missed|behind|failure|lost|streak/);
  });

  it("builds per-day last-7 activity for the chart, oldest first", () => {
    const daily = dailyActivityLast7(inputs());
    expect(daily.map((d) => d.date)).toEqual([
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
    ]);
    // Dec 10: check-in; Dec 15: habit; Dec 16: check-in + habit + journal
    expect(daily.map((d) => d.count)).toEqual([1, 0, 0, 0, 0, 1, 3]);
    expect(daily[6].weekdayLetter).toBe("W"); // Wed 16 Dec 2026
  });

  it("celebrates activity without scores or rankings", () => {
    const message = progressMessage(buildProgressSummary(inputs()));
    expect(message).toContain("last 7 days");
    expect(message.toLowerCase()).not.toMatch(/score|rank|level|points/);
  });
});
