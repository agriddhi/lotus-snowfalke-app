/**
 * Wellness log (Milestone 6, local slice + cloud sync).
 * Sleep entries are one per local day (upsert by date) with an
 * optional note — the same row carries the day's general wellness
 * note. Mood/energy history comes from check-ins (already synced);
 * this lib only summarizes them. No diagnoses, no predictions.
 */
import type { CheckInEntries, MoodId } from "./check-in";
import { datesLastNDays, parseDateKey } from "./habits";

export const WELLNESS_STORAGE_KIND = "lotus-wellness";
export const WELLNESS_STORAGE_VERSION = 1;
export const WELLNESS_STORAGE_KEY = "lotus-wellness-v1";

export const WELLNESS_NOTE_MAX = 500;

export type SleepEntry = {
  date: string; // local YYYY-MM-DD
  sleepHours: number | null;
  quality: number | null; // 1-5
  note: string;
};

export type SleepDraft = {
  date: string;
  sleepHours: number | null;
  quality: number | null;
  note: string;
};

export function validateSleepEntry(draft: SleepDraft): string | null {
  if (!parseDateKey(draft.date)) {
    return "Choose a valid date for this sleep entry.";
  }
  if (
    draft.sleepHours !== null &&
    (typeof draft.sleepHours !== "number" ||
      !Number.isFinite(draft.sleepHours) ||
      draft.sleepHours < 0 ||
      draft.sleepHours > 24)
  ) {
    return "Sleep hours must be between 0 and 24.";
  }
  if (
    draft.quality !== null &&
    (!Number.isInteger(draft.quality) || draft.quality < 1 || draft.quality > 5)
  ) {
    return "Sleep quality must be 1 to 5, or skipped.";
  }
  if (draft.note.trim().length > WELLNESS_NOTE_MAX) {
    return `Keep the wellness note under ${WELLNESS_NOTE_MAX} characters.`;
  }
  if (draft.sleepHours === null && draft.quality === null && !draft.note.trim()) {
    return "Add sleep hours, a quality score, or a short note first.";
  }
  return null;
}

export function upsertSleepEntry(entries: SleepEntry[], entry: SleepEntry): SleepEntry[] {
  const rest = entries.filter((existing) => existing.date !== entry.date);
  return [entry, ...rest].sort((a, b) => b.date.localeCompare(a.date));
}

export function serializeSleepEntries(entries: SleepEntry[]): string {
  return JSON.stringify({
    kind: WELLNESS_STORAGE_KIND,
    version: WELLNESS_STORAGE_VERSION,
    entries,
  });
}

function isValidSleepEntry(value: unknown): value is SleepEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<SleepEntry>;
  return (
    typeof entry.date === "string" &&
    parseDateKey(entry.date) !== null &&
    (entry.sleepHours === null ||
      entry.sleepHours === undefined ||
      (typeof entry.sleepHours === "number" &&
        Number.isFinite(entry.sleepHours) &&
        entry.sleepHours >= 0 &&
        entry.sleepHours <= 24)) &&
    (entry.quality === null ||
      entry.quality === undefined ||
      (Number.isInteger(entry.quality) &&
        (entry.quality as number) >= 1 &&
        (entry.quality as number) <= 5)) &&
    (entry.note === undefined ||
      (typeof entry.note === "string" && entry.note.length <= WELLNESS_NOTE_MAX))
  );
}

/** Safe parse: invalid rows dropped, missing fields defaulted. Never throws. */
export function parseSleepEntries(raw: string | null): SleepEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== WELLNESS_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== WELLNESS_STORAGE_VERSION
    ) {
      return [];
    }
    const entries = (parsed as { entries?: unknown }).entries;
    if (!Array.isArray(entries)) return [];
    return entries
      .filter(isValidSleepEntry)
      .map((entry) => ({
        date: entry.date,
        sleepHours: entry.sleepHours ?? null,
        quality: entry.quality ?? null,
        note: (entry.note ?? "").trim(),
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}

export type SleepSummary = {
  count: number;
  avgHours: number | null;
};

export function summarizeSleep(
  entries: SleepEntry[],
  endKey: string,
  windowDays: number,
): SleepSummary {
  const window = new Set(datesLastNDays(endKey, windowDays));
  const inWindow = entries.filter((entry) => window.has(entry.date));
  const hours = inWindow
    .map((entry) => entry.sleepHours)
    .filter((value): value is number => value !== null);
  return {
    count: inWindow.length,
    avgHours:
      hours.length === 0
        ? null
        : Math.round((hours.reduce((sum, h) => sum + h, 0) / hours.length) * 10) / 10,
  };
}

export type MoodEnergySummary = {
  count: number;
  avgEnergy: number | null;
  moodCounts: Partial<Record<MoodId, number>>;
};

export function summarizeMoodEnergy(
  checkIns: CheckInEntries,
  endKey: string,
  windowDays: number,
): MoodEnergySummary {
  const window = datesLastNDays(endKey, windowDays);
  const inWindow = window
    .map((day) => checkIns[day])
    .filter((entry) => entry !== undefined);
  const moodCounts: Partial<Record<MoodId, number>> = {};
  for (const entry of inWindow) {
    moodCounts[entry.mood] = (moodCounts[entry.mood] ?? 0) + 1;
  }
  return {
    count: inWindow.length,
    avgEnergy:
      inWindow.length === 0
        ? null
        : Math.round(
            (inWindow.reduce((sum, e) => sum + e.energy, 0) / inWindow.length) * 10,
          ) / 10,
    moodCounts,
  };
}
