import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { CheckInConflictError } from "./check-in-service";
import { createSupabaseCheckInRepository } from "./supabase-check-in-repository";

/**
 * Fake structural Supabase client — NO network, NO live project.
 * Verifies query shaping + row mapping + safe error sanitization only.
 */

const ROW = {
  id: "row-1",
  user_id: "user-a",
  checkin_date: "2026-12-16",
  mood: "calm",
  energy: 3,
  kind_step: "Drink water",
  note: "Slow morning.",
  created_at: "2026-12-16T10:00:00.000Z",
  updated_at: "2026-12-16T11:00:00.000Z",
};

function fakeClient(result: {
  data?: unknown;
  error?: { code?: string; message?: string } | null;
}) {
  const calls: { method: string; args: unknown[] }[] = [];
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    limit: vi.fn(async () => result),
    single: vi.fn(async () => result),
    maybeSingle: vi.fn(async () => result),
  };
  const table = {
    upsert: vi.fn((values: unknown, options: unknown) => {
      calls.push({ method: "upsert", args: [values, options] });
      return builder;
    }),
    select: vi.fn(() => {
      calls.push({ method: "select", args: [] });
      return builder;
    }),
    delete: vi.fn(() => builder),
  };
  const client = { from: vi.fn(() => table) } as unknown as SupabaseClient;
  return { client, table, builder, calls };
}

const record = {
  userId: "user-a",
  date: "2026-12-16",
  mood: "calm" as const,
  energy: 3,
  kindStep: "Drink water",
  note: "Slow morning.",
};

describe("Supabase check-in repository (fake client, no network)", () => {
  it("upserts with onConflict user_id,checkin_date and maps the row", async () => {
    const { client, table } = fakeClient({ data: ROW, error: null });
    const repo = createSupabaseCheckInRepository(client);

    const saved = await repo.upsertOwn(record);

    expect(table.upsert).toHaveBeenCalledWith(
      {
        user_id: "user-a",
        checkin_date: "2026-12-16",
        mood: "calm",
        energy: 3,
        kind_step: "Drink water",
        note: "Slow morning.",
      },
      { onConflict: "user_id,checkin_date" },
    );
    expect(saved).toMatchObject({
      id: "row-1",
      userId: "user-a",
      date: "2026-12-16",
      kindStep: "Drink water",
      createdAt: ROW.created_at,
    });
  });

  it("getOwnByDate scopes by user + date and maps null to null", async () => {
    const found = fakeClient({ data: ROW, error: null });
    const repo = createSupabaseCheckInRepository(found.client);
    expect((await repo.getOwnByDate("user-a", "2026-12-16"))?.id).toBe("row-1");
    expect(found.builder.eq).toHaveBeenCalledWith("user_id", "user-a");
    expect(found.builder.eq).toHaveBeenCalledWith("checkin_date", "2026-12-16");

    const missing = fakeClient({ data: null, error: null });
    expect(
      await createSupabaseCheckInRepository(missing.client).getOwnByDate(
        "user-a",
        "2026-12-15",
      ),
    ).toBeNull();
  });

  it("listOwn orders by date desc with limit", async () => {
    const { client, builder } = fakeClient({ data: [ROW], error: null });
    const repo = createSupabaseCheckInRepository(client);
    const rows = await repo.listOwn("user-a", 30);
    expect(rows).toHaveLength(1);
    expect(builder.order).toHaveBeenCalledWith("checkin_date", { ascending: false });
    expect(builder.limit).toHaveBeenCalledWith(30);
  });

  it("maps unique violations to Conflict and never leaks raw provider messages", async () => {
    const conflict = fakeClient({
      data: null,
      error: { code: "23505", message: "duplicate key value violates raw detail" },
    });
    await expect(
      createSupabaseCheckInRepository(conflict.client).upsertOwn(record),
    ).rejects.toBeInstanceOf(CheckInConflictError);

    const generic = fakeClient({
      data: null,
      error: { code: "XX000", message: "super secret provider detail xyz" },
    });
    await expect(
      createSupabaseCheckInRepository(generic.client).getOwnByDate(
        "user-a",
        "2026-12-16",
      ),
    ).rejects.toThrow("Check-in database operation failed.");
    await expect(
      createSupabaseCheckInRepository(generic.client).getOwnByDate(
        "user-a",
        "2026-12-16",
      ),
    ).rejects.not.toThrow(/secret|xyz/);
  });
});
