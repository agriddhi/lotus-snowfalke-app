/**
 * Private journal (Phase 3 local slice + cloud sync increment 2,
 * extended in Milestone 5 with mood/tags/collections/prompts).
 * Versioned safe localStorage following the check-in pattern;
 * signed-in saves sync to Supabase (RLS). Never public, never
 * AI-processed. Legacy entries missing the new fields parse with
 * safe defaults (mood null, tags [], favourite false, Personal).
 */
import { isMoodId, type MoodId } from "./check-in";

export const JOURNAL_STORAGE_KIND = "lotus-journal";
export const JOURNAL_STORAGE_VERSION = 1;
export const JOURNAL_STORAGE_KEY = "lotus-journal-v1";

export const JOURNAL_TITLE_MAX = 120;
export const JOURNAL_BODY_MAX = 5000;
export const JOURNAL_TAGS_MAX = 5;
export const JOURNAL_TAG_MAX_LENGTH = 24;

export const JOURNAL_COLLECTIONS = [
  "Personal",
  "Gratitude",
  "Reflection",
  "Growth",
  "Dreams",
  "Letters",
] as const;
export type JournalCollection = (typeof JOURNAL_COLLECTIONS)[number];
export const DEFAULT_JOURNAL_COLLECTION: JournalCollection = "Personal";

export type GuidedPrompt = {
  category: string;
  prompt: string;
  collection: JournalCollection;
};

export const GUIDED_PROMPTS: readonly GuidedPrompt[] = [
  {
    category: "Gratitude",
    prompt: "Three small things I'm grateful for today are…",
    collection: "Gratitude",
  },
  {
    category: "Daily reflection",
    prompt: "Today felt like… because…",
    collection: "Reflection",
  },
  {
    category: "Personal growth",
    prompt: "One way I grew a little today is…",
    collection: "Growth",
  },
  {
    category: "Self-discovery",
    prompt: "Something I noticed about myself today is…",
    collection: "Reflection",
  },
  {
    category: "Shadow-work reflection",
    prompt: "A feeling I usually avoid, and what it might be asking for…",
    collection: "Growth",
  },
  {
    category: "Future-self letter",
    prompt: "Dear future me — here's what today was really like…",
    collection: "Letters",
  },
  {
    category: "Dream journal",
    prompt: "Last night I dreamed… and it left me feeling…",
    collection: "Dreams",
  },
] as const;

export type JournalEntry = {
  id: string;
  title: string;
  body: string;
  mood: MoodId | null;
  tags: string[];
  favourite: boolean;
  collection: JournalCollection;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
};

export type JournalDraft = {
  title: string;
  body: string;
  mood?: MoodId | null;
  tags?: string[];
  favourite?: boolean;
  collection?: JournalCollection;
};

export function isJournalCollection(value: unknown): value is JournalCollection {
  return (
    typeof value === "string" &&
    (JOURNAL_COLLECTIONS as readonly string[]).includes(value)
  );
}

/** Normalize free-form tags: split on comma/space, lowercase, dedupe, cap. */
export function normalizeTags(input: string | string[]): string[] {
  const parts = Array.isArray(input)
    ? input
    : input.split(/[,\s]+/);
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of parts) {
    const tag = part.trim().toLowerCase().replace(/^#+/, "");
    if (!tag || tag.length > JOURNAL_TAG_MAX_LENGTH || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
    if (tags.length >= JOURNAL_TAGS_MAX) break;
  }
  return tags;
}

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
  if (draft.mood !== undefined && draft.mood !== null && !isMoodId(draft.mood)) {
    return "Choose a valid mood tag or none.";
  }
  if (draft.tags !== undefined && draft.tags.length > JOURNAL_TAGS_MAX) {
    return `Keep tags to ${JOURNAL_TAGS_MAX} or fewer.`;
  }
  if (
    draft.collection !== undefined &&
    !isJournalCollection(draft.collection)
  ) {
    return "Choose a valid collection.";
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
    mood: draft.mood ?? null,
    tags: normalizeTags(draft.tags ?? []),
    favourite: draft.favourite ?? false,
    collection: draft.collection ?? DEFAULT_JOURNAL_COLLECTION,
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
    mood: draft.mood !== undefined ? draft.mood : entry.mood,
    tags: draft.tags !== undefined ? normalizeTags(draft.tags) : entry.tags,
    favourite: draft.favourite ?? entry.favourite,
    collection: draft.collection ?? entry.collection,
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
  const moodOk =
    entry.mood === undefined || entry.mood === null || isMoodId(entry.mood);
  const tagsOk =
    entry.tags === undefined ||
    (Array.isArray(entry.tags) &&
      entry.tags.length <= JOURNAL_TAGS_MAX &&
      entry.tags.every(
        (tag) =>
          typeof tag === "string" &&
          tag.length > 0 &&
          tag.length <= JOURNAL_TAG_MAX_LENGTH,
      ));
  const collectionOk =
    entry.collection === undefined || isJournalCollection(entry.collection);
  const favouriteOk =
    entry.favourite === undefined || typeof entry.favourite === "boolean";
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
    moodOk &&
    tagsOk &&
    collectionOk &&
    favouriteOk &&
    typeof entry.createdAt === "string" &&
    !Number.isNaN(Date.parse(entry.createdAt)) &&
    typeof entry.updatedAt === "string" &&
    !Number.isNaN(Date.parse(entry.updatedAt))
  );
}

function withEntryDefaults(entry: JournalEntry): JournalEntry {
  return {
    ...entry,
    mood: entry.mood ?? null,
    tags: normalizeTags(entry.tags ?? []),
    favourite: entry.favourite ?? false,
    collection: entry.collection ?? DEFAULT_JOURNAL_COLLECTION,
  };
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
      .map(withEntryDefaults)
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

export type JournalFilters = {
  mood?: MoodId | null;
  tag?: string;
  collection?: JournalCollection | null;
  favouriteOnly?: boolean;
  dateKey?: string | null;
};

/**
 * Case-insensitive local filter over title/body/tags + structured
 * filters (mood, tag, collection, favourites, exact local date).
 * Empty filters = all entries.
 */
export function filterJournalEntries(
  entries: JournalEntry[],
  query: string,
  filters: JournalFilters = {},
): JournalEntry[] {
  const needle = query.trim().toLowerCase();
  const tagNeedle = (filters.tag ?? "").trim().toLowerCase();
  return entries.filter((entry) => {
    if (filters.mood && entry.mood !== filters.mood) return false;
    if (tagNeedle && !entry.tags.some((tag) => tag.includes(tagNeedle))) return false;
    if (filters.collection && entry.collection !== filters.collection) return false;
    if (filters.favouriteOnly && !entry.favourite) return false;
    if (filters.dateKey) {
      const day = new Date(entry.updatedAt);
      const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
      if (key !== filters.dateKey) return false;
    }
    if (!needle) return true;
    return (
      entry.title.toLowerCase().includes(needle) ||
      entry.body.toLowerCase().includes(needle) ||
      entry.tags.some((tag) => tag.includes(needle))
    );
  });
}
