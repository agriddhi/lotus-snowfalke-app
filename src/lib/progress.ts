/**
 * Progress summary (Phase 3, local-device slice).
 * Pure aggregation over the already-parsed local stores (check-ins,
 * habits, journal, pet). Counts only — deliberately no scores, levels,
 * ranks, streaks, or comparisons. Window logic is unit-tested here;
 * storage parsing stays in each feature's own lib.
 */

import { checkInDateKey, type CheckInEntries, type DailyCheckIn } from "./check-in";
import {
  completionsInLastNDays,
  datesLastNDays,
  isCompletedOn,
  parseDateKey,
  type Habit,
} from "./habits";
import type { JournalEntry } from "./journal";
import type { PetState } from "./pet";

export type ProgressSummary = {
  todayKey: string;
  checkInToday: DailyCheckIn | null;
  checkInsLast7: number;
  habitCount: number;
  habitCompletionsToday: number;
  habitCompletionsLast7: number;
  journalTotal: number;
  journalLast7: number;
  petName: string;
  petsGiven: number;
  treatsGiven: number;
};

export type ProgressInputs = {
  checkIns: CheckInEntries;
  habits: Habit[];
  journal: JournalEntry[];
  pet: PetState;
  todayKey: string;
};

export function buildProgressSummary(input: ProgressInputs): ProgressSummary {
  const { checkIns, habits, journal, pet, todayKey } = input;
  const last7 = new Set(datesLastNDays(todayKey, 7));

  const checkInToday = checkIns[todayKey] ?? null;
  const checkInsLast7 = Object.keys(checkIns).filter((day) => last7.has(day)).length;

  const habitCompletionsToday = habits.filter((habit) =>
    isCompletedOn(habit, todayKey),
  ).length;
  const habitCompletionsLast7 = habits.reduce(
    (sum, habit) => sum + completionsInLastNDays(habit, todayKey, 7),
    0,
  );

  const journalLast7 = journal.filter((entry) =>
    last7.has(checkInDateKey(new Date(entry.updatedAt))),
  ).length;

  return {
    todayKey,
    checkInToday,
    checkInsLast7,
    habitCount: habits.length,
    habitCompletionsToday,
    habitCompletionsLast7,
    journalTotal: journal.length,
    journalLast7,
    petName: pet.name,
    petsGiven: pet.petsGiven,
    treatsGiven: pet.treatsGiven,
  };
}

export type DailyActivity = {
  date: string;
  weekdayLetter: string;
  /** check-in (1) + habit ticks that day + journal saves that day */
  count: number;
};

/** Per-day activity for the last 7 days (oldest first) — chart input. */
export function dailyActivityLast7(input: ProgressInputs): DailyActivity[] {
  const { checkIns, habits, journal, todayKey } = input;
  const letters = ["S", "M", "T", "W", "T", "F", "S"];
  return datesLastNDays(todayKey, 7).map((date) => {
    const day = parseDateKey(date);
    const journalCount = journal.filter(
      (entry) => checkInDateKey(new Date(entry.updatedAt)) === date,
    ).length;
    return {
      date,
      weekdayLetter: day ? letters[day.getDay()] : "?",
      count:
        (checkIns[date] ? 1 : 0) +
        habits.filter((habit) => isCompletedOn(habit, date)).length +
        journalCount,
    };
  });
}

/** Total caring actions counted in the last 7 days (for the headline only). */
export function activityLast7(summary: ProgressSummary): number {
  return summary.checkInsLast7 + summary.habitCompletionsLast7 + summary.journalLast7;
}

export function progressMessage(summary: ProgressSummary): string {
  if (activityLast7(summary) === 0) {
    return "A fresh page — whenever you're ready, one small step counts.";
  }
  return "Look at all this care in the last 7 days ♡";
}
