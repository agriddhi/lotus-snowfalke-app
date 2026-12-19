import { describe, expect, it } from "vitest";
import {
  JournalAuthorizationError,
  JournalNotFoundError,
  JournalValidationError,
  createOwnJournalEntry,
  deleteOwnJournalEntry,
  getOwnJournalEntry,
  listOwnJournalEntries,
  updateOwnJournalEntry,
  type JournalRepository,
  type SavedJournalEntry,
} from "./journal-service";

const USER = "user-a";
const OTHER = "user-b";
const T1 = "2026-12-16T10:00:00.000Z";
const T2 = "2026-12-16T11:00:00.000Z";

class FakeJournalRepository implements JournalRepository {
  rows = new Map<string, SavedJournalEntry>();
  createCalls = 0;

  async createOwn(record: Parameters<JournalRepository["createOwn"]>[0]) {
    this.createCalls += 1;
    const saved: SavedJournalEntry = {
      id: `entry-${this.rows.size + 1}`,
      userId: record.userId,
      title: record.title,
      body: record.body,
      mood: record.mood,
      tags: record.tags,
      favourite: record.favourite,
      collection: record.collection,
      createdAt: T1,
      updatedAt: T1,
    };
    this.rows.set(saved.id, saved);
    return saved;
  }

  async getOwnById(userId: string, id: string) {
    const found = this.rows.get(id) ?? null;
    return found && found.userId === userId ? found : null;
  }

  async listOwn(userId: string, limit: number) {
    return [...this.rows.values()]
      .filter((row) => row.userId === userId)
      .slice(0, limit);
  }

  async updateOwn(
    userId: string,
    id: string,
    changes: Parameters<JournalRepository["updateOwn"]>[2],
  ) {
    const existing = this.rows.get(id);
    if (!existing || existing.userId !== userId) return null;
    const updated = { ...existing, ...changes, updatedAt: T2 };
    this.rows.set(id, updated);
    return updated;
  }

  async deleteOwn(userId: string, id: string) {
    const existing = this.rows.get(id);
    if (!existing || existing.userId !== userId) return null;
    this.rows.delete(id);
    return existing;
  }
}

const input = { title: "  Grateful today ", body: " Slow morning, good chai. " };

describe("createOwnJournalEntry", () => {
  it("trims, defaults an empty title, and saves under the owner", async () => {
    const repo = new FakeJournalRepository();
    const saved = await createOwnJournalEntry(USER, { title: " ", body: input.body }, repo);
    expect(saved).toMatchObject({
      userId: USER,
      title: "Untitled entry",
      body: "Slow morning, good chai.",
    });
  });

  it("rejects unauthenticated creates without touching the repository", async () => {
    const repo = new FakeJournalRepository();
    await expect(createOwnJournalEntry("", input, repo)).rejects.toBeInstanceOf(
      JournalAuthorizationError,
    );
    expect(repo.createCalls).toBe(0);
  });

  it("validates body/title types and lengths server-side", async () => {
    const repo = new FakeJournalRepository();
    for (const bad of [
      { title: "x", body: "   " },
      { title: "x".repeat(121), body: "ok" },
      { title: "x", body: "x".repeat(5001) },
      { title: 42, body: "ok" },
      { title: "x", body: null },
    ]) {
      await expect(createOwnJournalEntry(USER, bad, repo)).rejects.toBeInstanceOf(
        JournalValidationError,
      );
    }
    expect(repo.createCalls).toBe(0);
  });
});

describe("get/list/update/delete ownership", () => {
  it("CRUDs own entries; update preserves id + createdAt", async () => {
    const repo = new FakeJournalRepository();
    const created = await createOwnJournalEntry(USER, input, repo);

    expect((await getOwnJournalEntry(USER, created.id, repo)).title).toBe("Grateful today");

    const updated = await updateOwnJournalEntry(
      USER,
      created.id,
      { title: "Revised", body: "New words." },
      repo,
    );
    expect(updated).toMatchObject({ id: created.id, createdAt: T1, updatedAt: T2 });

    const deleted = await deleteOwnJournalEntry(USER, created.id, repo);
    expect(deleted.id).toBe(created.id);
    await expect(getOwnJournalEntry(USER, created.id, repo)).rejects.toBeInstanceOf(
      JournalNotFoundError,
    );
  });

  it("rejects foreign-owner rows returned by a broken repository", async () => {
    const foreign: SavedJournalEntry = {
      id: "entry-9",
      userId: OTHER,
      title: "Theirs",
      body: "private",
      mood: null,
      tags: [],
      favourite: false,
      collection: "Personal",
      createdAt: T1,
      updatedAt: T1,
    };
    const repo: JournalRepository = {
      createOwn: async () => foreign,
      getOwnById: async () => foreign,
      listOwn: async () => [foreign],
      updateOwn: async () => foreign,
      deleteOwn: async () => foreign,
    };
    await expect(createOwnJournalEntry(USER, input, repo)).rejects.toBeInstanceOf(
      JournalAuthorizationError,
    );
    await expect(getOwnJournalEntry(USER, "entry-9", repo)).rejects.toBeInstanceOf(
      JournalAuthorizationError,
    );
    await expect(listOwnJournalEntries(USER, repo)).rejects.toBeInstanceOf(
      JournalAuthorizationError,
    );
    await expect(
      updateOwnJournalEntry(USER, "entry-9", input, repo),
    ).rejects.toBeInstanceOf(JournalAuthorizationError);
    await expect(deleteOwnJournalEntry(USER, "entry-9", repo)).rejects.toBeInstanceOf(
      JournalAuthorizationError,
    );
  });

  it("missing entries are NotFound; lists sort newest updated first", async () => {
    const repo = new FakeJournalRepository();
    await expect(getOwnJournalEntry(USER, "nope", repo)).rejects.toBeInstanceOf(
      JournalNotFoundError,
    );
    await expect(deleteOwnJournalEntry(USER, "nope", repo)).rejects.toBeInstanceOf(
      JournalNotFoundError,
    );
    await expect(updateOwnJournalEntry(USER, "nope", input, repo)).rejects.toBeInstanceOf(
      JournalNotFoundError,
    );

    const first = await createOwnJournalEntry(USER, input, repo);
    await createOwnJournalEntry(OTHER, input, repo);
    await updateOwnJournalEntry(USER, first.id, { title: "Edited", body: "Later." }, repo);
    const listed = await listOwnJournalEntries(USER, repo);
    expect(listed.map((row) => row.title)).toEqual(["Edited"]);
  });

  it("validates entry ids", async () => {
    const repo = new FakeJournalRepository();
    await expect(getOwnJournalEntry(USER, "", repo)).rejects.toBeInstanceOf(
      JournalValidationError,
    );
    await expect(getOwnJournalEntry(USER, 42, repo)).rejects.toBeInstanceOf(
      JournalValidationError,
    );
  });
});
