/**
 * Habit tracker (Phase 3, local-device slice).
 * Versioned safe localStorage following the check-in/journal pattern:
 * device-only in this milestone — no sync, sharing, points, reminders,
 * or streak pressure. Completions are local date keys (YYYY-MM-DD);
 * missing a day simply leaves a blank dot, never a loss or warning.
 */

export const HABITS_STORAGE_KIND = "lotus-habits";
export const HABITS_STORAGE_VERSION = 1;
export const HABITS_STORAGE_KEY = "lotus-habits-v1";

export const HABIT_NAME_MAX = 80;

export type Habit = {
  id: string;
  name: string;
  createdAt: string; // ISO timestamp
  completions: string[]; // sorted unique local date keys
};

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

export function buildHabit(id: string, name: string, createdAt: string): Habit {
  return { id, name: name.trim(), createdAt, completions: [] };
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
  return (
    typeof habit.id === "string" &&
    habit.id.length > 0 &&
    habit.id.length <= 100 &&
    typeof habit.name === "string" &&
    habit.name.trim().length > 0 &&
    habit.name.length <= HABIT_NAME_MAX &&
    typeof habit.createdAt === "string" &&
    !Number.isNaN(Date.parse(habit.createdAt)) &&
    Array.isArray(habit.completions) &&
    habit.completions.length <= 3660 &&
    habit.completions.every(
      (day) => typeof day === "string" && parseDateKey(day) !== null,
    )
  );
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
    return habits.filter(isValidHabit).map((habit) => ({
      ...habit,
      completions: [...new Set(habit.completions)].sort(),
    }));
  } catch {
    return [];
  }
}
