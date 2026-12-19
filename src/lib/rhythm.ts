/**
 * My Rhythm (Milestone 6, local slice + cloud sync).
 * Daily optional self-ratings (energy/mood/focus/social energy,
 * sleep hours, note) — patterns are described from the user's own
 * numbers only (weekday averages, last-7/-28 summaries). No
 * diagnosis, no cycle prediction, no health claims.
 *
 * Period tracking is a SEPARATE opt-in store inside the same blob
 * (separate key/object below): off by default, user-controlled,
 * deletable entries, cycle lengths shown only as date differences
 * between recorded starts — never predictions.
 */

import { datesLastNDays, parseDateKey } from "./habits";

export const RHYTHM_STORAGE_KIND = "lotus-rhythm";
export const RHYTHM_STORAGE_VERSION = 1;
export const RHYTHM_STORAGE_KEY = "lotus-rhythm-v1";

export const RHYTHM_NOTE_MAX = 500;
export type RhythmMetric = "energy" | "mood" | "focus" | "social";
export const RHYTHM_METRICS: readonly RhythmMetric[] = [
  "energy",
  "mood",
  "focus",
  "social",
] as const;

export type RhythmEntry = {
  date: string; // local YYYY-MM-DD
  energy: number | null; // 1-5
  mood: number | null; // 1-5 (own scale, separate from check-in faces)
  focus: number | null; // 1-5
  social: number | null; // 1-5 social energy
  sleepHours: number | null;
  note: string;
};

export type RhythmDraft = Omit<RhythmEntry, "date"> & { date: string };

export type PeriodEntry = {
  id: string;
  startDate: string; // local YYYY-MM-DD
  note: string;
};

export type RhythmStore = {
  entries: RhythmEntry[];
  periodEnabled: boolean;
  periodEntries: PeriodEntry[];
};

export const EMPTY_RHYTHM_STORE: RhythmStore = {
  entries: [],
  periodEnabled: false,
  periodEntries: [],
};

function isMetric(value: unknown): value is number | null {
  return (
    value === null ||
    value === undefined ||
    (Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 5)
  );
}

export function validateRhythmEntry(draft: RhythmDraft): string | null {
  if (!parseDateKey(draft.date)) return "Choose a valid date.";
  for (const metric of RHYTHM_METRICS) {
    if (!isMetric(draft[metric])) {
      return "Ratings must be 1 to 5, or skipped.";
    }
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
  if (draft.note.trim().length > RHYTHM_NOTE_MAX) {
    return `Keep the note under ${RHYTHM_NOTE_MAX} characters.`;
  }
  const hasAny =
    RHYTHM_METRICS.some((metric) => draft[metric] !== null) ||
    draft.sleepHours !== null ||
    draft.note.trim().length > 0;
  if (!hasAny) return "Add at least one rating, sleep hours, or a short note first.";
  return null;
}

export function upsertRhythmEntry(entries: RhythmEntry[], entry: RhythmEntry): RhythmEntry[] {
  const rest = entries.filter((existing) => existing.date !== entry.date);
  return [entry, ...rest].sort((a, b) => b.date.localeCompare(a.date));
}

export type WeekdayAverage = {
  weekday: number; // 0=Sun..6=Sat
  label: string;
  energy: number | null;
  mood: number | null;
  focus: number | null;
  social: number | null;
  sleepHours: number | null;
  count: number;
};

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10;
}

/** Per-weekday averages over the window ending at endKey (patterns, not predictions). */
export function weekdayAverages(
  entries: RhythmEntry[],
  endKey: string,
  windowDays = 28,
): WeekdayAverage[] {
  const window = new Set(datesLastNDays(endKey, windowDays));
  const inWindow = entries.filter((entry) => window.has(entry.date));
  return WEEKDAY_LABELS.map((label, weekday) => {
    const forDay = inWindow.filter(
      (entry) => parseDateKey(entry.date)?.getDay() === weekday,
    );
    const collect = (pick: (entry: RhythmEntry) => number | null) =>
      forDay.map(pick).filter((v): v is number => v !== null);
    return {
      weekday,
      label,
      energy: average(collect((e) => e.energy)),
      mood: average(collect((e) => e.mood)),
      focus: average(collect((e) => e.focus)),
      social: average(collect((e) => e.social)),
      sleepHours: average(collect((e) => e.sleepHours)),
      count: forDay.length,
    };
  });
}

export function validatePeriodEntry(entry: Omit<PeriodEntry, "id">): string | null {
  if (!parseDateKey(entry.startDate)) return "Choose a valid start date.";
  if (entry.note.trim().length > RHYTHM_NOTE_MAX) {
    return `Keep the note under ${RHYTHM_NOTE_MAX} characters.`;
  }
  return null;
}

/** Differences in days between consecutive starts (ascending) — descriptive only. */
export function cycleLengths(periodEntries: PeriodEntry[]): number[] {
  const sorted = [...periodEntries].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  );
  const lengths: number[] = [];
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = parseDateKey(sorted[i - 1].startDate);
    const curr = parseDateKey(sorted[i].startDate);
    if (prev && curr) {
      lengths.push(Math.round((curr.getTime() - prev.getTime()) / 86_400_000));
    }
  }
  return lengths;
}

export function serializeRhythmStore(store: RhythmStore): string {
  return JSON.stringify({
    kind: RHYTHM_STORAGE_KIND,
    version: RHYTHM_STORAGE_VERSION,
    store,
  });
}

function isValidRhythmEntry(value: unknown): value is RhythmEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<RhythmEntry>;
  return (
    typeof entry.date === "string" &&
    parseDateKey(entry.date) !== null &&
    RHYTHM_METRICS.every((metric) => isMetric(entry[metric])) &&
    (entry.sleepHours === null ||
      entry.sleepHours === undefined ||
      (typeof entry.sleepHours === "number" &&
        Number.isFinite(entry.sleepHours) &&
        entry.sleepHours >= 0 &&
        entry.sleepHours <= 24)) &&
    (entry.note === undefined ||
      (typeof entry.note === "string" && entry.note.length <= RHYTHM_NOTE_MAX))
  );
}

function isValidPeriodEntry(value: unknown): value is PeriodEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<PeriodEntry>;
  return (
    typeof entry.id === "string" &&
    entry.id.length > 0 &&
    typeof entry.startDate === "string" &&
    parseDateKey(entry.startDate) !== null &&
    (entry.note === undefined ||
      (typeof entry.note === "string" && entry.note.length <= RHYTHM_NOTE_MAX))
  );
}

/** Safe parse with defaults (period tracking off unless explicitly on). Never throws. */
export function parseRhythmStore(raw: string | null): RhythmStore {
  if (!raw) return { entries: [], periodEnabled: false, periodEntries: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== RHYTHM_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== RHYTHM_STORAGE_VERSION
    ) {
      return { entries: [], periodEnabled: false, periodEntries: [] };
    }
    const store = (parsed as { store?: Partial<RhythmStore> }).store;
    if (!store || typeof store !== "object") {
      return { entries: [], periodEnabled: false, periodEntries: [] };
    }
    const entries = (Array.isArray(store.entries) ? store.entries : [])
      .filter(isValidRhythmEntry)
      .map((entry) => ({
        date: entry.date,
        energy: entry.energy ?? null,
        mood: entry.mood ?? null,
        focus: entry.focus ?? null,
        social: entry.social ?? null,
        sleepHours: entry.sleepHours ?? null,
        note: (entry.note ?? "").trim(),
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
    const periodEntries = (
      Array.isArray(store.periodEntries) ? store.periodEntries : []
    )
      .filter(isValidPeriodEntry)
      .map((entry) => ({ ...entry, note: (entry.note ?? "").trim() }))
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
    return {
      entries,
      periodEnabled: store.periodEnabled === true,
      periodEntries,
    };
  } catch {
    return { entries: [], periodEnabled: false, periodEntries: [] };
  }
}
