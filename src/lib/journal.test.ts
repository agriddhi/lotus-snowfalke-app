import { describe, expect, it } from "vitest";
import {
  buildJournalEntry,
  buildMonthGrid,
  applyJournalEdit,
  filterJournalEntries,
  monthKey,
  normalizeTags,
  parseJournalEntries,
  serializeJournalEntries,
  validateJournalEntry,
} from "./journal";

const NOW = "2026-12-16T10:00:00.000Z";
const LATER = "2026-12-16T11:00:00.000Z";

describe("journal validation", () => {
  it("requires some body text", () => {
    expect(validateJournalEntry({ title: "Hi", body: "   " })).toMatch(/one sentence/);
    expect(validateJournalEntry({ title: "", body: "Today was okay." })).toBeNull();
  });

  it("caps title and body lengths", () => {
    expect(validateJournalEntry({ title: "x".repeat(121), body: "ok" })).toMatch(/120/);
    expect(validateJournalEntry({ title: "", body: "x".repeat(5001) })).toMatch(/5000/);
  });
});

describe("journal build + edit", () => {
  it("trims text and defaults an empty title", () => {
    expect(
      buildJournalEntry("e1", { title: "  ", body: "  Grateful today. " }, NOW),
    ).toEqual({
      id: "e1",
      title: "Untitled entry",
      body: "Grateful today.",
      mood: null,
      tags: [],
      favourite: false,
      collection: "Personal",
      createdAt: NOW,
      updatedAt: NOW,
    });
  });

  it("editing preserves id + createdAt and advances updatedAt", () => {
    const original = buildJournalEntry("e1", { title: "Old", body: "First draft." }, NOW);
    const edited = applyJournalEdit(original, { title: "New", body: "Revised." }, LATER);
    expect(edited).toEqual({
      id: "e1",
      title: "New",
      body: "Revised.",
      mood: null,
      tags: [],
      favourite: false,
      collection: "Personal",
      createdAt: NOW,
      updatedAt: LATER,
    });
  });
});

describe("journal storage", () => {
  it("round-trips and sorts newest first", () => {
    const older = buildJournalEntry("e1", { title: "Older", body: "One." }, NOW);
    const newer = buildJournalEntry("e2", { title: "Newer", body: "Two." }, LATER);
    expect(parseJournalEntries(serializeJournalEntries([older, newer]))).toEqual([
      newer,
      older,
    ]);
  });

  it("returns [] for missing, corrupt, or foreign data", () => {
    expect(parseJournalEntries(null)).toEqual([]);
    expect(parseJournalEntries("nope")).toEqual([]);
    expect(
      parseJournalEntries(JSON.stringify({ kind: "other", version: 1, entries: [] })),
    ).toEqual([]);
  });

  it("drops invalid entries, keeps valid ones", () => {
    const good = buildJournalEntry("e1", { title: "Good", body: "Kept." }, NOW);
    const raw = JSON.stringify({
      kind: "lotus-journal",
      version: 1,
      entries: [
        good,
        { ...good, id: "e2", body: "   " },
        { ...good, id: "e3", createdAt: "not-a-date" },
        { ...good, id: "" },
        "nonsense",
      ],
    });
    expect(parseJournalEntries(raw)).toEqual([good]);
  });

  it("builds a Monday-first month grid", () => {
    // Dec 2026: 1st is a Tuesday -> one leading pad; 31 days -> 5 weeks.
    const weeks = buildMonthGrid(2026, 11);
    expect(weeks[0]).toEqual([null, 1, 2, 3, 4, 5, 6]);
    expect(weeks.flat()).toContain(31);
    expect(weeks).toHaveLength(5);
    expect(monthKey(2026, 0)).toBe("2026-01");
    expect(monthKey(2026, 11)).toBe("2026-12");
  });

  it("normalizes tags (split, lowercase, dedupe, cap) and applies field defaults", () => {
    expect(normalizeTags("Morning, CHAI morning #slow")).toEqual([
      "morning",
      "chai",
      "slow",
    ]);
    const entry = buildJournalEntry(
      "e9",
      { title: "T", body: "B", mood: "calm", tags: ["One", "two"], favourite: true, collection: "Gratitude" },
      NOW,
    );
    expect(entry).toMatchObject({
      mood: "calm",
      tags: ["one", "two"],
      favourite: true,
      collection: "Gratitude",
    });
    // Legacy entry without new fields parses with defaults.
    const legacy = parseJournalEntries(
      JSON.stringify({
        kind: "lotus-journal",
        version: 1,
        entries: [
          { id: "old", title: "Old", body: "Legacy body.", createdAt: NOW, updatedAt: NOW },
        ],
      }),
    );
    expect(legacy[0]).toMatchObject({
      mood: null,
      tags: [],
      favourite: false,
      collection: "Personal",
    });
    expect(
      validateJournalEntry({ title: "x", body: "ok", mood: "angry" as never }),
    ).toMatch(/mood/);
    expect(
      validateJournalEntry({ title: "x", body: "ok", collection: "Nope" as never }),
    ).toMatch(/collection/);
  });

  it("filters by mood, tag, collection, favourite, and date", () => {
    const a = buildJournalEntry(
      "e1",
      { title: "A", body: "one", mood: "calm", tags: ["chai"], favourite: true, collection: "Gratitude" },
      NOW,
    );
    const b = buildJournalEntry(
      "e2",
      { title: "B", body: "two", mood: "tired", tags: ["study"], collection: "Personal" },
      LATER,
    );
    expect(filterJournalEntries([a, b], "", { mood: "calm" })).toEqual([a]);
    expect(filterJournalEntries([a, b], "", { tag: "chai" })).toEqual([a]);
    expect(filterJournalEntries([a, b], "", { collection: "Gratitude" })).toEqual([a]);
    expect(filterJournalEntries([a, b], "", { favouriteOnly: true })).toEqual([a]);
    const dayKey = `${new Date(NOW).getFullYear()}-${String(new Date(NOW).getMonth() + 1).padStart(2, "0")}-${String(new Date(NOW).getDate()).padStart(2, "0")}`;
    expect(filterJournalEntries([a, b], "", { dateKey: dayKey })).toHaveLength(2);
    expect(filterJournalEntries([a, b], "chai")).toEqual([a]); // tags searchable
  });

  it("filters case-insensitively by title or body", () => {
    const a = buildJournalEntry("e1", { title: "Study notes", body: "Loops in C++." }, NOW);
    const b = buildJournalEntry("e2", { title: "Morning", body: "Slow chai." }, LATER);
    expect(filterJournalEntries([a, b], "CHA")).toEqual([b]);
    expect(filterJournalEntries([a, b], "study")).toEqual([a]);
    expect(filterJournalEntries([a, b], "  ")).toEqual([a, b]);
    expect(filterJournalEntries([a, b], "zzz")).toEqual([]);
  });
});
