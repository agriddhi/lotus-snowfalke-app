import { describe, expect, it } from "vitest";
import {
  buildJournalEntry,
  buildMonthGrid,
  applyJournalEdit,
  filterJournalEntries,
  monthKey,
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

  it("filters case-insensitively by title or body", () => {
    const a = buildJournalEntry("e1", { title: "Study notes", body: "Loops in C++." }, NOW);
    const b = buildJournalEntry("e2", { title: "Morning", body: "Slow chai." }, LATER);
    expect(filterJournalEntries([a, b], "CHA")).toEqual([b]);
    expect(filterJournalEntries([a, b], "study")).toEqual([a]);
    expect(filterJournalEntries([a, b], "  ")).toEqual([a, b]);
    expect(filterJournalEntries([a, b], "zzz")).toEqual([]);
  });
});
