import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { createSupabaseHabitRepository } from "./supabase-habit-repository";

/** Fake structural client — NO network, NO live project. */

const HABIT_ROW = {
  id: "habit-1",
  user_id: "user-a",
  name: "Read 20m",
  category: "learning",
  frequency: "daily",
  scheduled_days: [],
  reminder_time: null,
  created_at: "2026-12-16T10:00:00.000Z",
  updated_at: "2026-12-16T11:00:00.000Z",
};

const COMPLETION_ROWS = [
  { habit_id: "habit-1", completion_date: "2026-12-15" },
  { habit_id: "habit-1", completion_date: "2026-12-16" },
];

function fakeClient(results: {
  habit?: { data?: unknown; error?: { code?: string; message?: string } | null };
  completions?: { data?: unknown; error?: { code?: string; message?: string } | null };
}) {
  const habitResult = results.habit ?? { data: HABIT_ROW, error: null };
  const completionResult = results.completions ?? {
    data: COMPLETION_ROWS,
    error: null,
  };

  const habitBuilder: Record<string, unknown> = {
    select: vi.fn(() => habitBuilder),
    insert: vi.fn(() => habitBuilder),
    update: vi.fn(() => habitBuilder),
    delete: vi.fn(() => habitBuilder),
    eq: vi.fn(() => habitBuilder),
    order: vi.fn(() => habitBuilder),
    limit: vi.fn(async () => habitResult),
    single: vi.fn(async () => habitResult),
    maybeSingle: vi.fn(async () => habitResult),
  };
  habitBuilder.select = vi.fn(() => habitBuilder);

  const completionBuilder: Record<string, unknown> = {
    select: vi.fn(() => completionBuilder),
    insert: vi.fn(() => completionBuilder),
    upsert: vi.fn(() => completionBuilder),
    delete: vi.fn(() => completionBuilder),
    eq: vi.fn(() => completionBuilder),
    in: vi.fn(() => completionBuilder),
    order: vi.fn(async () => completionResult),
    maybeSingle: vi.fn(async () => completionResult),
  };

  const client = {
    from: vi.fn((table: string) =>
      table === "habits" ? habitBuilder : completionBuilder,
    ),
  } as unknown as SupabaseClient;
  return { client, habitBuilder, completionBuilder };
}

describe("Supabase habit repository (fake client, no network)", () => {
  it("create inserts user_id + name and returns empty completions", async () => {
    const { client, habitBuilder } = fakeClient({});
    const repo = createSupabaseHabitRepository(client);
    const saved = await repo.createOwn({
      userId: "user-a",
      name: "Read 20m",
      category: "learning",
      frequency: "daily",
      scheduledDays: [],
      reminderTime: null,
    });
    expect(habitBuilder.insert).toHaveBeenCalledWith({
      user_id: "user-a",
      name: "Read 20m",
      category: "learning",
      frequency: "daily",
      scheduled_days: [],
      reminder_time: null,
    });
    expect(saved).toMatchObject({ id: "habit-1", userId: "user-a", completions: [] });
  });

  it("get/list compose completions grouped by habit", async () => {
    const got = fakeClient({});
    const repo = createSupabaseHabitRepository(got.client);
    const habit = await repo.getOwnById("user-a", "habit-1");
    expect(habit?.completions).toEqual(["2026-12-15", "2026-12-16"]);
    expect(got.completionBuilder.in).toHaveBeenCalledWith("habit_id", ["habit-1"]);

    const listed = fakeClient({
      habit: { data: [HABIT_ROW], error: null },
    });
    const rows = await createSupabaseHabitRepository(listed.client).listOwn("user-a", 50);
    expect(rows).toHaveLength(1);
    expect(rows[0].completions).toEqual(["2026-12-15", "2026-12-16"]);
    expect(listed.habitBuilder.order).toHaveBeenCalledWith("created_at", {
      ascending: true,
    });
    expect(listed.habitBuilder.limit).toHaveBeenCalledWith(50);
  });

  it("setCompletion upserts with ignoreDuplicates, then refetches composed habit", async () => {
    const { client, completionBuilder } = fakeClient({});
    const repo = createSupabaseHabitRepository(client);
    const updated = await repo.setCompletionOwn("user-a", "habit-1", "2026-12-16", true);
    expect(completionBuilder.upsert).toHaveBeenCalledWith(
      { habit_id: "habit-1", completion_date: "2026-12-16" },
      { onConflict: "habit_id,completion_date", ignoreDuplicates: true },
    );
    expect(updated?.completions).toEqual(["2026-12-15", "2026-12-16"]);

    const { client: client2, completionBuilder: cb2 } = fakeClient({});
    await createSupabaseHabitRepository(client2).setCompletionOwn(
      "user-a",
      "habit-1",
      "2026-12-16",
      false,
    );
    expect(cb2.delete).toHaveBeenCalled();
    expect(cb2.eq).toHaveBeenCalledWith("completion_date", "2026-12-16");
  });

  it("missing habit maps to null; provider errors stay generic (no raw leak)", async () => {
    const missing = fakeClient({ habit: { data: null, error: null } });
    expect(
      await createSupabaseHabitRepository(missing.client).getOwnById("user-a", "nope"),
    ).toBeNull();

    const failing = fakeClient({
      habit: {
        data: null,
        error: { code: "XX000", message: "super secret habit detail xyz" },
      },
    });
    await expect(
      createSupabaseHabitRepository(failing.client).createOwn({
        userId: "user-a",
        name: "Read",
        category: "learning",
        frequency: "daily",
        scheduledDays: [],
        reminderTime: null,
      }),
    ).rejects.toThrow("Habit database operation failed.");
    await expect(
      createSupabaseHabitRepository(failing.client).listOwn("user-a", 10),
    ).rejects.not.toThrow(/secret|xyz/);
  });
});
