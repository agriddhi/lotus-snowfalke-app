/**
 * Habit tracker (Phase 3 local slice + cloud sync, extended M5).
 * Versioned safe localStorage following the check-in/journal pattern.
 * Completions are local date keys (YYYY-MM-DD); missing a scheduled
 * day simply leaves a blank dot — no streaks, scores, or punishment,
 * ever. Reminder time is a saved preference shown on the habit;
 * actual firing currently rides the check-in reminder settings.
 */
import { isValidReminderTime } from "./reminders";

export const HABITS_STORAGE_KIND = "lotus-habits";
export const HABITS_STORAGE_VERSION = 1;
export const HABITS_STORAGE_KEY = "lotus-habits-v1";

export const HABIT_NAME_MAX = 80;

export const HABIT_CATEGORIES = [
  { id: "learning", label: "Learning" },
  { id: "health", label: "Health" },
  { id: "personal-care", label: "Personal care" },
  { id: "productivity", label: "Productivity" },
  { id: "mindfulness", label: "Mindfulness" },
  { id: "creativity", label: "Creativity" },
] as const;
export type HabitCategory = (typeof HABIT_CATEGORIES)[number]["id"];
export const DEFAULT_HABIT_CATEGORY: HabitCategory = "personal-care";

export const HABIT_FREQUENCIES = [
  { id: "daily", label: "Every day" },
  { id: "weekdays", label: "Weekdays (Mon–Fri)" },
  { id: "weekly", label: "Specific days" },
] as const;
export type HabitFrequency = (typeof HABIT_FREQUENCIES)[number]["id"];
export const DEFAULT_HABIT_FREQUENCY: HabitFrequency = "daily";

export type Habit = {
  id: string;
  name: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  /** JS weekday numbers (0=Sun..6=Sat); meaningful only for weekly. */
  scheduledDays: number[];
  /** Preferred reminder HH:MM or null. Display/preference only (M5). */
  reminderTime: string | null;
  createdAt: string; // ISO timestamp
  completions: string[]; // sorted unique local date keys
};

export type HabitOptions = {
  category?: HabitCategory;
  frequency?: HabitFrequency;
  scheduledDays?: number[];
  reminderTime?: string | null;
};

export function isHabitCategory(value: unknown): value is HabitCategory {
  return (
    typeof value === "string" &&
    HABIT_CATEGORIES.some((category) => category.id === value)
  );
}

export function isHabitFrequency(value: unknown): value is HabitFrequency {
  return (
    typeof value === "string" &&
    HABIT_FREQUENCIES.some((frequency) => frequency.id === value)
  );
}

/** Canonical scheduled weekdays for a frequency ([] daily implicit). */
export function normalizeScheduledDays(
  frequency: HabitFrequency,
  days: number[] | undefined,
): number[] {
  if (frequency === "daily") return [];
  if (frequency === "weekdays") return [1, 2, 3, 4, 5];
  const valid = [
    ...new Set(
      (days ?? []).filter(
        (day) => Number.isInteger(day) && day >= 0 && day <= 6,
      ),
    ),
  ].sort();
  return valid.length > 0 ? valid : [1];
}

export function validateHabitOptions(options: HabitOptions): string | null {
  if (options.category !== undefined && !isHabitCategory(options.category)) {
    return "Choose a valid habit category.";
  }
  if (
    options.frequency !== undefined &&
    !isHabitFrequency(options.frequency)
  ) {
    return "Choose a valid habit frequency.";
  }
  if (options.reminderTime !== undefined && options.reminderTime !== null) {
    if (!isValidReminderTime(options.reminderTime)) {
      return "Reminder time must be HH:MM, or leave it empty.";
    }
  }
  return null;
}

/** Is this local date a scheduled day for the habit? */
export function isScheduledOn(habit: Habit, dateKey: string): boolean {
  const date = parseDateKey(dateKey);
  if (!date) return false;
  if (habit.frequency === "daily") return true;
  const weekday = date.getDay();
  if (habit.frequency === "weekdays") return weekday >= 1 && weekday <= 5;
  return habit.scheduledDays.includes(weekday);
}

/**
 * Consistency over scheduled days in the last N days (no streak
 * language anywhere): percent is null when nothing was scheduled.
 */
export function habitConsistency(
  habit: Habit,
  endKey: string,
  windowDays = 28,
): { scheduled: number; done: number; percent: number | null } {
  const days = datesLastNDays(endKey, windowDays).filter((day) =>
    isScheduledOn(habit, day),
  );
  const done = days.filter((day) => habit.completions.includes(day)).length;
  return {
    scheduled: days.length,
    done,
    percent: days.length === 0 ? null : Math.round((done / days.length) * 100),
  };
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Parse a YYYY-MM-DD key to a local Date, rejecting rollover dates like 2026-02-31. */
export function parseDateKey(key: string): Date | null {
  if (!DATE_KEY_RE.test(key)) return null;
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The n local date keys ending at endKey, oldest first. */
export function datesLastNDays(endKey: string, n: number): string[] {
  const end = parseDateKey(endKey);
  if (!end || n < 1) return [];
  const keys: string[] = [];
  for (let offset = n - 1; offset >= 0; offset -= 1) {
    const day = new Date(end.getFullYear(), end.getMonth(), end.getDate() - offset);
    keys.push(formatDateKey(day));
  }
  return keys;
}

export function validateHabitName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return "Give your habit a short name first.";
  if (trimmed.length > HABIT_NAME_MAX) {
    return `Keep the habit name under ${HABIT_NAME_MAX} characters.`;
  }
  return null;
}

export function buildHabit(
  id: string,
  name: string,
  createdAt: string,
  options: HabitOptions = {},
): Habit {
  const frequency = options.frequency ?? DEFAULT_HABIT_FREQUENCY;
  return {
    id,
    name: name.trim(),
    category: options.category ?? DEFAULT_HABIT_CATEGORY,
    frequency,
    scheduledDays: normalizeScheduledDays(frequency, options.scheduledDays),
    reminderTime: options.reminderTime ?? null,
    createdAt,
    completions: [],
  };
}

export function isCompletedOn(habit: Habit, dateKey: string): boolean {
  return habit.completions.includes(dateKey);
}

/** Toggle one day; result stays sorted + duplicate-free. Pure. */
export function toggleHabitCompletion(habit: Habit, dateKey: string): Habit {
  if (!parseDateKey(dateKey)) return habit;
  const completions = habit.completions.includes(dateKey)
    ? habit.completions.filter((day) => day !== dateKey)
    : [...habit.completions, dateKey].sort();
  return { ...habit, completions };
}

export function completionsInLastNDays(habit: Habit, endKey: string, n: number): number {
  const window = new Set(datesLastNDays(endKey, n));
  return habit.completions.filter((day) => window.has(day)).length;
}

export function serializeHabits(habits: Habit[]): string {
  return JSON.stringify({
    kind: HABITS_STORAGE_KIND,
    version: HABITS_STORAGE_VERSION,
    habits,
  });
}

function isValidHabit(value: unknown): value is Habit {
  if (typeof value !== "object" || value === null) return false;
  const habit = value as Partial<Habit>;
  const categoryOk =
    habit.category === undefined || isHabitCategory(habit.category);
  const frequencyOk =
    habit.frequency === undefined || isHabitFrequency(habit.frequency);
  const daysOk =
    habit.scheduledDays === undefined ||
    (Array.isArray(habit.scheduledDays) &&
      habit.scheduledDays.every(
        (day) => Number.isInteger(day) && day >= 0 && day <= 6,
      ));
  const reminderOk =
    habit.reminderTime === undefined ||
    habit.reminderTime === null ||
    isValidReminderTime(habit.reminderTime);
  return (
    typeof habit.id === "string" &&
    habit.id.length > 0 &&
    habit.id.length <= 100 &&
    typeof habit.name === "string" &&
    habit.name.trim().length > 0 &&
    habit.name.length <= HABIT_NAME_MAX &&
    categoryOk &&
    frequencyOk &&
    daysOk &&
    reminderOk &&
    typeof habit.createdAt === "string" &&
    !Number.isNaN(Date.parse(habit.createdAt)) &&
    Array.isArray(habit.completions) &&
    habit.completions.length <= 3660 &&
    habit.completions.every(
      (day) => typeof day === "string" && parseDateKey(day) !== null,
    )
  );
}

function withHabitDefaults(habit: Habit): Habit {
  const frequency = habit.frequency ?? DEFAULT_HABIT_FREQUENCY;
  return {
    ...habit,
    category: habit.category ?? DEFAULT_HABIT_CATEGORY,
    frequency,
    scheduledDays: normalizeScheduledDays(frequency, habit.scheduledDays),
    reminderTime: habit.reminderTime ?? null,
  };
}

/** Safe parse: invalid habits dropped, completions deduped + sorted. Never throws. */
export function parseHabits(raw: string | null): Habit[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== HABITS_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== HABITS_STORAGE_VERSION
    ) {
      return [];
    }
    const habits = (parsed as { habits?: unknown }).habits;
    if (!Array.isArray(habits)) return [];
    return habits.filter(isValidHabit).map((habit) =>
        withHabitDefaults({
          ...habit,
          completions: [...new Set(habit.completions)].sort(),
        }),
      );
  } catch {
    return [];
  }
}
