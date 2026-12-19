import { describe, expect, it } from "vitest";
import {
  HabitAuthorizationError,
  HabitNotFoundError,
  HabitValidationError,
  createOwnHabit,
  deleteOwnHabit,
  getOwnHabit,
  listOwnHabits,
  renameOwnHabit,
  setOwnHabitCompletion,
  type HabitRepository,
  type SavedHabit,
} from "./habit-service";

const USER = "user-a";
const OTHER = "user-b";
const T1 = "2026-12-16T10:00:00.000Z";
const T2 = "2026-12-16T11:00:00.000Z";

class FakeHabitRepository implements HabitRepository {
  rows = new Map<string, SavedHabit>();
  createCalls = 0;

  async createOwn(record: Parameters<HabitRepository["createOwn"]>[0]) {
    this.createCalls += 1;
    const saved: SavedHabit = {
      id: `habit-${this.rows.size + 1}`,
      userId: record.userId,
      name: record.name,
      category: record.category,
      frequency: record.frequency,
      scheduledDays: record.scheduledDays,
      reminderTime: record.reminderTime,
      createdAt: T1,
      updatedAt: T1,
      completions: [],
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

  async renameOwn(userId: string, id: string, name: string) {
    const existing = this.rows.get(id);
    if (!existing || existing.userId !== userId) return null;
    const updated = { ...existing, name, updatedAt: T2 };
    this.rows.set(id, updated);
    return updated;
  }

  async updateOwn(
    userId: string,
    id: string,
    changes: Parameters<HabitRepository["updateOwn"]>[2],
  ) {
    const existing = this.rows.get(id);
    if (!existing || existing.userId !== userId) return null;
    const updated = { ...existing, ...changes, updatedAt: T2 };
    this.rows.set(id, updated);
    return updated;
  }

  async setCompletionOwn(userId: string, habitId: string, date: string, completed: boolean) {
    const existing = this.rows.get(habitId);
    if (!existing || existing.userId !== userId) return null;
    const completions = completed
      ? [...new Set([...existing.completions, date])].sort()
      : existing.completions.filter((day) => day !== date);
    const updated = { ...existing, completions };
    this.rows.set(habitId, updated);
    return updated;
  }

  async deleteOwn(userId: string, id: string) {
    const existing = this.rows.get(id);
    if (!existing || existing.userId !== userId) return null;
    this.rows.delete(id);
    return existing;
  }
}

describe("createOwnHabit", () => {
  it("trims the name and saves under the authenticated owner", async () => {
    const repo = new FakeHabitRepository();
    const saved = await createOwnHabit(USER, "  Read 20m ", repo);
    expect(saved).toMatchObject({ userId: USER, name: "Read 20m", completions: [] });
  });

  it("rejects unauthenticated creates without touching the repository", async () => {
    const repo = new FakeHabitRepository();
    await expect(createOwnHabit(null, "Read", repo)).rejects.toBeInstanceOf(
      HabitAuthorizationError,
    );
    expect(repo.createCalls).toBe(0);
  });

  it("validates names server-side", async () => {
    const repo = new FakeHabitRepository();
    for (const bad of ["", "   ", "x".repeat(81), 42, null]) {
      await expect(createOwnHabit(USER, bad, repo)).rejects.toBeInstanceOf(
        HabitValidationError,
      );
    }
    expect(repo.createCalls).toBe(0);
  });
});

describe("completions + ownership", () => {
  it("sets and unsets a day idempotently through the service", async () => {
    const repo = new FakeHabitRepository();
    const habit = await createOwnHabit(USER, "Read", repo);

    const done = await setOwnHabitCompletion(USER, habit.id, "2026-12-16", true, repo);
    expect(done.completions).toEqual(["2026-12-16"]);
    const doneAgain = await setOwnHabitCompletion(USER, habit.id, "2026-12-16", true, repo);
    expect(doneAgain.completions).toEqual(["2026-12-16"]);
    const undone = await setOwnHabitCompletion(USER, habit.id, "2026-12-16", false, repo);
    expect(undone.completions).toEqual([]);
  });

  it("validates dates and the completed flag", async () => {
    const repo = new FakeHabitRepository();
    const habit = await createOwnHabit(USER, "Read", repo);
    await expect(
      setOwnHabitCompletion(USER, habit.id, "2026-02-31", true, repo),
    ).rejects.toBeInstanceOf(HabitValidationError);
    await expect(
      setOwnHabitCompletion(USER, habit.id, "2026-12-16", "yes", repo),
    ).rejects.toBeInstanceOf(HabitValidationError);
  });

  it("rename/delete/get enforce ownership and not-found", async () => {
    const repo = new FakeHabitRepository();
    const habit = await createOwnHabit(USER, "Read", repo);

    const renamed = await renameOwnHabit(USER, habit.id, " Read 20m ", repo);
    expect(renamed.name).toBe("Read 20m");
    expect(renamed.createdAt).toBe(habit.createdAt);

    await expect(getOwnHabit(OTHER, habit.id, repo)).rejects.toBeInstanceOf(
      HabitNotFoundError,
    );
    await expect(renameOwnHabit(USER, "missing", "X", repo)).rejects.toBeInstanceOf(
      HabitNotFoundError,
    );
    await expect(deleteOwnHabit(USER, "missing", repo)).rejects.toBeInstanceOf(
      HabitNotFoundError,
    );

    await deleteOwnHabit(USER, habit.id, repo);
    expect(await listOwnHabits(USER, repo)).toEqual([]);
  });

  it("rejects foreign-owner rows returned by a broken repository", async () => {
    const foreign: SavedHabit = {
      id: "habit-9",
      userId: OTHER,
      name: "Theirs",
      category: "learning",
      frequency: "daily",
      scheduledDays: [],
      reminderTime: null,
      createdAt: T1,
      updatedAt: T1,
      completions: [],
    };
    const repo: HabitRepository = {
      createOwn: async () => foreign,
      getOwnById: async () => foreign,
      listOwn: async () => [foreign],
      renameOwn: async () => foreign,
      updateOwn: async () => foreign,
      setCompletionOwn: async () => foreign,
      deleteOwn: async () => foreign,
    };
    await expect(createOwnHabit(USER, "Mine", repo)).rejects.toBeInstanceOf(
      HabitAuthorizationError,
    );
    await expect(getOwnHabit(USER, "habit-9", repo)).rejects.toBeInstanceOf(
      HabitAuthorizationError,
    );
    await expect(listOwnHabits(USER, repo)).rejects.toBeInstanceOf(
      HabitAuthorizationError,
    );
    await expect(
      setOwnHabitCompletion(USER, "habit-9", "2026-12-16", true, repo),
    ).rejects.toBeInstanceOf(HabitAuthorizationError);
  });

  it("lists only own habits oldest-created first", async () => {
    const repo = new FakeHabitRepository();
    await createOwnHabit(USER, "First", repo);
    await createOwnHabit(OTHER, "Theirs", repo);
    await createOwnHabit(USER, "Second", repo);
    const listed = await listOwnHabits(USER, repo);
    expect(listed.map((h) => h.name)).toEqual(["First", "Second"]);
  });
});
