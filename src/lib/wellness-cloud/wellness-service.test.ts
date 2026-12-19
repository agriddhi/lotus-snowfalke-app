import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import {
  WellnessAuthorizationError,
  WellnessNotFoundError,
  WellnessValidationError,
  deleteOwnSleepEntry,
  listOwnSleepEntries,
  upsertOwnSleepEntry,
  type SavedSleepEntry,
  type WellnessRepository,
} from "./wellness-service";
import { createSupabaseWellnessRepository } from "./supabase-wellness-repository";

const USER = "user-a";
const OTHER = "user-b";
const TODAY = "2026-12-16";

class FakeWellnessRepository implements WellnessRepository {
  rows = new Map<string, SavedSleepEntry>();
  upsertCalls = 0;

  async upsertOwn(record: Parameters<WellnessRepository["upsertOwn"]>[0]) {
    this.upsertCalls += 1;
    const key = `${record.userId}|${record.date}`;
    const existing = this.rows.get(key);
    const saved: SavedSleepEntry = {
      ...record,
      id: existing?.id ?? `sleep-${this.rows.size + 1}`,
      createdAt: existing?.createdAt ?? "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T11:00:00.000Z",
    };
    this.rows.set(key, saved);
    return saved;
  }

  async listOwn(userId: string, limit: number) {
    return [...this.rows.values()]
      .filter((row) => row.userId === userId)
      .slice(0, limit);
  }

  async deleteOwn(userId: string, id: string) {
    const found = [...this.rows.values()].find((row) => row.id === id) ?? null;
    if (!found || found.userId !== userId) return null;
    this.rows.delete(`${found.userId}|${found.date}`);
    return found;
  }
}

describe("wellness service", () => {
  it("upserts by date (second save replaces, one row)", async () => {
    const repo = new FakeWellnessRepository();
    await upsertOwnSleepEntry(USER, { date: TODAY, sleepHours: 6, quality: 3, note: "" }, repo);
    const again = await upsertOwnSleepEntry(
      USER,
      { date: TODAY, sleepHours: 7.5, quality: 4, note: "Better" },
      repo,
    );
    expect(again).toMatchObject({ sleepHours: 7.5, quality: 4, note: "Better" });
    expect(await listOwnSleepEntries(USER, repo)).toHaveLength(1);
  });

  it("validates auth + fields without touching the repository", async () => {
    const repo = new FakeWellnessRepository();
    await expect(
      upsertOwnSleepEntry("", { date: TODAY, sleepHours: 7 }, repo),
    ).rejects.toBeInstanceOf(WellnessAuthorizationError);
    for (const bad of [
      { date: "2026-02-31", sleepHours: 7 },
      { date: TODAY, sleepHours: 25 },
      { date: TODAY, sleepHours: "7" },
      { date: TODAY, quality: 6 },
      { date: TODAY, sleepHours: null, quality: null, note: "   " },
    ]) {
      await expect(upsertOwnSleepEntry(USER, bad, repo)).rejects.toBeInstanceOf(
        WellnessValidationError,
      );
    }
    expect(repo.upsertCalls).toBe(0);
  });

  it("delete requires ownership; missing is NotFound", async () => {
    const repo = new FakeWellnessRepository();
    const saved = await upsertOwnSleepEntry(USER, { date: TODAY, sleepHours: 7 }, repo);
    await expect(deleteOwnSleepEntry(OTHER, saved.id, repo)).rejects.toBeInstanceOf(
      WellnessNotFoundError,
    );
    expect((await deleteOwnSleepEntry(USER, saved.id, repo)).id).toBe(saved.id);
    await expect(deleteOwnSleepEntry(USER, saved.id, repo)).rejects.toBeInstanceOf(
      WellnessNotFoundError,
    );
  });
});

describe("Supabase wellness adapter (fake client)", () => {
  const ROW = {
    id: "sleep-1",
    user_id: "user-a",
    log_date: TODAY,
    sleep_hours: 7.5,
    quality: 4,
    note: "Good",
    created_at: "2026-12-16T10:00:00.000Z",
    updated_at: "2026-12-16T11:00:00.000Z",
  };

  function fake(result: { data?: unknown; error?: { code?: string; message?: string } | null }) {
    const builder = {
      select: vi.fn(() => builder),
      eq: vi.fn(() => builder),
      order: vi.fn(() => builder),
      limit: vi.fn(async () => result),
      single: vi.fn(async () => result),
      maybeSingle: vi.fn(async () => result),
    };
    const table = {
      upsert: vi.fn(() => builder),
      select: vi.fn(() => builder),
      delete: vi.fn(() => builder),
    };
    const client = { from: vi.fn(() => table) } as unknown as SupabaseClient;
    return { client, table, builder };
  }

  it("upserts with onConflict user_id,log_date and maps numeric hours", async () => {
    const { client, table } = fake({ data: ROW, error: null });
    const repo = createSupabaseWellnessRepository(client);
    const saved = await repo.upsertOwn({
      userId: USER,
      date: TODAY,
      sleepHours: 7.5,
      quality: 4,
      note: "Good",
    });
    expect(table.upsert).toHaveBeenCalledWith(
      { user_id: USER, log_date: TODAY, sleep_hours: 7.5, quality: 4, note: "Good" },
      { onConflict: "user_id,log_date" },
    );
    expect(saved).toMatchObject({ id: "sleep-1", sleepHours: 7.5, quality: 4 });
  });

  it("provider errors stay generic", async () => {
    const { client } = fake({
      data: null,
      error: { code: "XX000", message: "secret wellness detail xyz" },
    });
    const repo = createSupabaseWellnessRepository(client);
    await expect(repo.listOwn(USER, 10)).rejects.toThrow(
      "Wellness database operation failed.",
    );
    await expect(repo.listOwn(USER, 10)).rejects.not.toThrow(/secret|xyz/);
  });
});
