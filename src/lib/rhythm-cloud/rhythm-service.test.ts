import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import {
  RhythmAuthorizationError,
  RhythmNotFoundError,
  RhythmValidationError,
  createOwnPeriodEntry,
  deleteOwnPeriodEntry,
  deleteOwnRhythmEntry,
  listOwnPeriodEntries,
  listOwnRhythmEntries,
  upsertOwnRhythmEntry,
  type RhythmRepository,
  type SavedPeriodEntry,
  type SavedRhythmEntry,
} from "./rhythm-service";
import { createSupabaseRhythmRepository } from "./supabase-rhythm-repository";

const USER = "user-a";
const OTHER = "user-b";
const TODAY = "2026-12-16";

class FakeRhythmRepository implements RhythmRepository {
  entries = new Map<string, SavedRhythmEntry>();
  periods = new Map<string, SavedPeriodEntry>();
  upsertCalls = 0;

  async upsertOwn(record: Parameters<RhythmRepository["upsertOwn"]>[0]) {
    this.upsertCalls += 1;
    const key = `${record.userId}|${record.date}`;
    const existing = this.entries.get(key);
    const saved: SavedRhythmEntry = {
      ...record,
      id: existing?.id ?? `rhythm-${this.entries.size + 1}`,
      createdAt: existing?.createdAt ?? "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T11:00:00.000Z",
    };
    this.entries.set(key, saved);
    return saved;
  }

  async listOwn(userId: string, limit: number) {
    return [...this.entries.values()].filter((r) => r.userId === userId).slice(0, limit);
  }

  async deleteOwn(userId: string, id: string) {
    const found = [...this.entries.values()].find((r) => r.id === id) ?? null;
    if (!found || found.userId !== userId) return null;
    this.entries.delete(`${found.userId}|${found.date}`);
    return found;
  }

  async createPeriodOwn(record: Parameters<RhythmRepository["createPeriodOwn"]>[0]) {
    const saved: SavedPeriodEntry = {
      ...record,
      id: `period-${this.periods.size + 1}`,
      createdAt: "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T10:00:00.000Z",
    };
    this.periods.set(saved.id, saved);
    return saved;
  }

  async listPeriodOwn(userId: string, limit: number) {
    return [...this.periods.values()].filter((r) => r.userId === userId).slice(0, limit);
  }

  async deletePeriodOwn(userId: string, id: string) {
    const found = this.periods.get(id) ?? null;
    if (!found || found.userId !== userId) return null;
    this.periods.delete(id);
    return found;
  }
}

describe("rhythm service", () => {
  it("upserts by date and validates metrics", async () => {
    const repo = new FakeRhythmRepository();
    const saved = await upsertOwnRhythmEntry(
      USER,
      { date: TODAY, energy: 4, mood: null, focus: 3, social: 2, sleepHours: 7.5, note: " ok " },
      repo,
    );
    expect(saved).toMatchObject({ energy: 4, focus: 3, note: "ok" });
    await expect(
      upsertOwnRhythmEntry(USER, { date: TODAY, energy: 6 }, repo),
    ).rejects.toBeInstanceOf(RhythmValidationError);
    await expect(
      upsertOwnRhythmEntry(USER, { date: "2026-02-31", energy: 3 }, repo),
    ).rejects.toBeInstanceOf(RhythmValidationError);
    await expect(
      upsertOwnRhythmEntry("", { date: TODAY, energy: 3 }, repo),
    ).rejects.toBeInstanceOf(RhythmAuthorizationError);
  });

  it("period entries are separate: create/list/delete with ownership", async () => {
    const repo = new FakeRhythmRepository();
    const created = await createOwnPeriodEntry(
      USER,
      { startDate: "2026-12-01", note: "Started" },
      repo,
    );
    expect(created).toMatchObject({ userId: USER, startDate: "2026-12-01", note: "Started" });
    expect(await listOwnPeriodEntries(USER, repo)).toHaveLength(1);
    expect(await listOwnPeriodEntries(OTHER, repo)).toEqual([]);
    await expect(deleteOwnPeriodEntry(OTHER, created.id, repo)).rejects.toBeInstanceOf(
      RhythmNotFoundError,
    );
    await deleteOwnPeriodEntry(USER, created.id, repo);
    expect(await listOwnPeriodEntries(USER, repo)).toEqual([]);
    await expect(
      createOwnPeriodEntry(USER, { startDate: "bogus" }, repo),
    ).rejects.toBeInstanceOf(RhythmValidationError);
  });

  it("delete rhythm entry requires ownership", async () => {
    const repo = new FakeRhythmRepository();
    const saved = await upsertOwnRhythmEntry(USER, { date: TODAY, mood: 4 }, repo);
    await expect(deleteOwnRhythmEntry(OTHER, saved.id, repo)).rejects.toBeInstanceOf(
      RhythmNotFoundError,
    );
    expect((await deleteOwnRhythmEntry(USER, saved.id, repo)).id).toBe(saved.id);
    expect(await listOwnRhythmEntries(USER, repo)).toEqual([]);
  });
});

describe("Supabase rhythm adapter (fake client)", () => {
  const RHYTHM_ROW = {
    id: "r1",
    user_id: "user-a",
    entry_date: TODAY,
    energy: 4,
    mood: null,
    focus: 3,
    social: 2,
    sleep_hours: "7.5",
    note: "ok",
    created_at: "2026-12-16T10:00:00.000Z",
    updated_at: "2026-12-16T11:00:00.000Z",
  };
  const PERIOD_ROW = {
    id: "p1",
    user_id: "user-a",
    start_date: "2026-12-01",
    note: "",
    created_at: "2026-12-16T10:00:00.000Z",
    updated_at: "2026-12-16T10:00:00.000Z",
  };

  function fake(result: { data?: unknown; error?: { code?: string; message?: string } | null }) {
    const builder = {
      select: vi.fn(() => builder),
      insert: vi.fn(() => builder),
      upsert: vi.fn(() => builder),
      delete: vi.fn(() => builder),
      eq: vi.fn(() => builder),
      order: vi.fn(() => builder),
      limit: vi.fn(async () => result),
      single: vi.fn(async () => result),
      maybeSingle: vi.fn(async () => result),
    };
    const client = { from: vi.fn(() => builder) } as unknown as SupabaseClient;
    return { client, builder };
  }

  it("upsert uses onConflict user_id,entry_date and maps numeric sleep", async () => {
    const { client, builder } = fake({ data: RHYTHM_ROW, error: null });
    const repo = createSupabaseRhythmRepository(client);
    const saved = await repo.upsertOwn({
      userId: USER,
      date: TODAY,
      energy: 4,
      mood: null,
      focus: 3,
      social: 2,
      sleepHours: 7.5,
      note: "ok",
    });
    expect(builder.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ entry_date: TODAY, sleep_hours: 7.5 }),
      { onConflict: "user_id,entry_date" },
    );
    expect(saved.sleepHours).toBe(7.5);
  });

  it("period create maps row; errors stay generic", async () => {
    const { client, builder } = fake({ data: PERIOD_ROW, error: null });
    const repo = createSupabaseRhythmRepository(client);
    const saved = await repo.createPeriodOwn({
      userId: USER,
      startDate: "2026-12-01",
      note: "",
    });
    expect(builder.insert).toHaveBeenCalledWith({
      user_id: USER,
      start_date: "2026-12-01",
      note: "",
    });
    expect(saved.startDate).toBe("2026-12-01");

    const failing = fake({
      data: null,
      error: { code: "XX000", message: "secret rhythm detail xyz" },
    });
    await expect(
      createSupabaseRhythmRepository(failing.client).listOwn(USER, 10),
    ).rejects.toThrow("Rhythm database operation failed.");
  });
});
