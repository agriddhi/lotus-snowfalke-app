/**
 * Daily check-in (Phase 3, first local slice).
 * Provider-independent types + safe local serialization, following the
 * local-preferences pattern: data lives only in this browser/device in
 * this milestone. Server persistence (Supabase table + RLS) is a separate
 * approved increment — nothing here is synced or shared.
 */

export const CHECK_IN_STORAGE_KIND = "lotus-checkin";
export const CHECK_IN_STORAGE_VERSION = 1;
export const CHECK_IN_STORAGE_KEY = "lotus-checkin-v1";

export const MOODS = [
  { id: "calm", label: "Calm", emoji: "😌" },
  { id: "happy", label: "Happy", emoji: "🙂" },
  { id: "tired", label: "Tired", emoji: "😴" },
  { id: "excited", label: "Excited", emoji: "🤩" },
  { id: "sad", label: "Sad", emoji: "🥹" },
] as const;

export type MoodId = (typeof MOODS)[number]["id"];

export type DailyCheckIn = {
  date: string; // local YYYY-MM-DD
  mood: MoodId;
  energy: number; // integer 1-5
  kindStep: string;
  note: string;
};

export type CheckInDraft = {
  mood: MoodId | null;
  energy: number | null;
  kindStep: string;
  note: string;
};

export type CheckInEntries = Record<string, DailyCheckIn>;

export function isMoodId(value: unknown): value is MoodId {
  return MOODS.some((mood) => mood.id === value);
}

/** Local calendar key (avoids UTC date shifts from toISOString). */
export function checkInDateKey(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function validateDailyCheckIn(draft: CheckInDraft): string | null {
  if (!draft.mood || !isMoodId(draft.mood)) {
    return "Choose how you're feeling today.";
  }
  if (
    draft.energy === null ||
    !Number.isInteger(draft.energy) ||
    draft.energy < 1 ||
    draft.energy > 5
  ) {
    return "Choose your energy today (1 to 5).";
  }
  if (draft.kindStep.trim().length > 120) {
    return "Keep your kind next step under 120 characters.";
  }
  if (draft.note.trim().length > 1000) {
    return "Keep your note under 1000 characters.";
  }
  return null;
}

export function buildDailyCheckIn(date: string, draft: CheckInDraft): DailyCheckIn {
  return {
    date,
    mood: draft.mood as MoodId,
    energy: draft.energy as number,
    kindStep: draft.kindStep.trim(),
    note: draft.note.trim(),
  };
}

export function serializeCheckIns(entries: CheckInEntries): string {
  return JSON.stringify({
    kind: CHECK_IN_STORAGE_KIND,
    version: CHECK_IN_STORAGE_VERSION,
    entries,
  });
}

/**
 * Safe parse: corrupt, foreign, or partially invalid data is dropped
 * entry-by-entry instead of crashing the page. Never throws.
 */
export function parseCheckIns(raw: string | null): CheckInEntries {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== CHECK_IN_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== CHECK_IN_STORAGE_VERSION
    ) {
      return {};
    }
    const entries = (parsed as { entries?: unknown }).entries;
    if (typeof entries !== "object" || entries === null) return {};

    const result: CheckInEntries = {};
    for (const [key, value] of Object.entries(entries)) {
      if (typeof value !== "object" || value === null) continue;
      const entry = value as Partial<DailyCheckIn>;
      if (
        entry.date === key &&
        /^\d{4}-\d{2}-\d{2}$/.test(key) &&
        isMoodId(entry.mood) &&
        Number.isInteger(entry.energy) &&
        (entry.energy as number) >= 1 &&
        (entry.energy as number) <= 5 &&
        typeof entry.kindStep === "string" &&
        entry.kindStep.length <= 120 &&
        typeof entry.note === "string" &&
        entry.note.length <= 1000
      ) {
        result[key] = entry as DailyCheckIn;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function moodLabel(mood: MoodId): string {
  return MOODS.find((m) => m.id === mood)?.label ?? mood;
}

export function moodEmoji(mood: MoodId): string {
  return MOODS.find((m) => m.id === mood)?.emoji ?? "";
}
