/**
 * Private journal (Phase 3, local-device slice).
 * Versioned safe localStorage following the check-in pattern:
 * device-only in this milestone — no sync, sharing, AI processing,
 * photos/attachments, or search server. Cloud persistence with RLS
 * is a separate approved increment.
 */

export const JOURNAL_STORAGE_KIND = "lotus-journal";
export const JOURNAL_STORAGE_VERSION = 1;
export const JOURNAL_STORAGE_KEY = "lotus-journal-v1";

export const JOURNAL_TITLE_MAX = 120;
export const JOURNAL_BODY_MAX = 5000;

export type JournalEntry = {
  id: string;
  title: string;
  body: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
};

export type JournalDraft = {
  title: string;
  body: string;
};

export function validateJournalEntry(draft: JournalDraft): string | null {
  if (draft.body.trim().length === 0) {
    return "Write a little something first — even one sentence counts.";
  }
  if (draft.body.trim().length > JOURNAL_BODY_MAX) {
    return `Keep this entry under ${JOURNAL_BODY_MAX} characters.`;
  }
  if (draft.title.trim().length > JOURNAL_TITLE_MAX) {
    return `Keep the title under ${JOURNAL_TITLE_MAX} characters.`;
  }
  return null;
}

export function buildJournalEntry(
  id: string,
  draft: JournalDraft,
  now: string,
): JournalEntry {
  const title = draft.title.trim();
  return {
    id,
    title: title.length > 0 ? title : "Untitled entry",
    body: draft.body.trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function applyJournalEdit(
  entry: JournalEntry,
  draft: JournalDraft,
  now: string,
): JournalEntry {
  const title = draft.title.trim();
  return {
    ...entry,
    title: title.length > 0 ? title : "Untitled entry",
    body: draft.body.trim(),
    updatedAt: now,
  };
}

export function serializeJournalEntries(entries: JournalEntry[]): string {
  return JSON.stringify({
    kind: JOURNAL_STORAGE_KIND,
    version: JOURNAL_STORAGE_VERSION,
    entries,
  });
}

function isValidEntry(value: unknown): value is JournalEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<JournalEntry>;
  return (
    typeof entry.id === "string" &&
    entry.id.length > 0 &&
    entry.id.length <= 100 &&
    typeof entry.title === "string" &&
    entry.title.length > 0 &&
    entry.title.length <= JOURNAL_TITLE_MAX &&
    typeof entry.body === "string" &&
    entry.body.trim().length > 0 &&
    entry.body.length <= JOURNAL_BODY_MAX &&
    typeof entry.createdAt === "string" &&
    !Number.isNaN(Date.parse(entry.createdAt)) &&
    typeof entry.updatedAt === "string" &&
    !Number.isNaN(Date.parse(entry.updatedAt))
  );
}

/** Safe parse: corrupt/foreign/invalid entries dropped, never throws. */
export function parseJournalEntries(raw: string | null): JournalEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== JOURNAL_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== JOURNAL_STORAGE_VERSION
    ) {
      return [];
    }
    const entries = (parsed as { entries?: unknown }).entries;
    if (!Array.isArray(entries)) return [];
    return entries
      .filter(isValidEntry)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

/**
 * Monday-first month grid for the journal calendar view.
 * Returns weeks of day-of-month numbers (null = padding outside month).
 */
export function buildMonthGrid(year: number, monthIndex: number): (number | null)[][] {
  const first = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Monday-first offset: Mon=0 ... Sun=6
  const offset = (first.getDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

export function monthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

/** Case-insensitive local filter over title + body. Empty query = all. */
export function filterJournalEntries(
  entries: JournalEntry[],
  query: string,
): JournalEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(needle) ||
      entry.body.toLowerCase().includes(needle),
  );
}
