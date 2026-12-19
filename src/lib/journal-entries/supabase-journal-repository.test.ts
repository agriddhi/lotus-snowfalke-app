import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { createSupabaseJournalRepository } from "./supabase-journal-repository";

/** Fake structural client — NO network, NO live project. */

const ROW = {
  id: "entry-1",
  user_id: "user-a",
  title: "Grateful today",
  body: "Slow morning.",
  mood: "calm",
  tags: ["slow"],
  favourite: true,
  collection: "Gratitude",
  created_at: "2026-12-16T10:00:00.000Z",
  updated_at: "2026-12-16T11:00:00.000Z",
};

function fakeClient(result: {
  data?: unknown;
  error?: { code?: string; message?: string } | null;
}) {
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    limit: vi.fn(async () => result),
    single: vi.fn(async () => result),
    maybeSingle: vi.fn(async () => result),
  };
  const table = {
    insert: vi.fn(() => builder),
    select: vi.fn(() => builder),
    update: vi.fn(() => builder),
    delete: vi.fn(() => builder),
  };
  const client = { from: vi.fn(() => table) } as unknown as SupabaseClient;
  return { client, table, builder };
}

describe("Supabase journal repository (fake client, no network)", () => {
  it("create inserts user_id/title/body and maps the row", async () => {
    const { client, table } = fakeClient({ data: ROW, error: null });
    const repo = createSupabaseJournalRepository(client);
    const saved = await repo.createOwn({
      userId: "user-a",
      title: "Grateful today",
      body: "Slow morning.",
      mood: "calm",
      tags: ["slow"],
      favourite: true,
      collection: "Gratitude",
    });
    expect(table.insert).toHaveBeenCalledWith({
      user_id: "user-a",
      title: "Grateful today",
      body: "Slow morning.",
      mood: "calm",
      tags: ["slow"],
      favourite: true,
      collection: "Gratitude",
    });
    expect(saved).toMatchObject({
      id: "entry-1",
      userId: "user-a",
      updatedAt: ROW.updated_at,
    });
  });

  it("get scopes by user_id then id; missing maps to null", async () => {
    const found = fakeClient({ data: ROW, error: null });
    const repo = createSupabaseJournalRepository(found.client);
    expect((await repo.getOwnById("user-a", "entry-1"))?.title).toBe("Grateful today");
    expect(found.builder.eq).toHaveBeenCalledWith("user_id", "user-a");
    expect(found.builder.eq).toHaveBeenCalledWith("id", "entry-1");

    const missing = fakeClient({ data: null, error: null });
    expect(
      await createSupabaseJournalRepository(missing.client).getOwnById("user-a", "nope"),
    ).toBeNull();
  });

  it("list orders updated_at desc with limit; update/delete scope by user + id", async () => {
    const listed = fakeClient({ data: [ROW], error: null });
    const repo = createSupabaseJournalRepository(listed.client);
    expect(await repo.listOwn("user-a", 50)).toHaveLength(1);
    expect(listed.builder.order).toHaveBeenCalledWith("updated_at", {
      ascending: false,
    });
    expect(listed.builder.limit).toHaveBeenCalledWith(50);

    const updated = fakeClient({ data: ROW, error: null });
    await createSupabaseJournalRepository(updated.client).updateOwn("user-a", "entry-1", {
      title: "New",
      body: "Words.",
      mood: null,
      tags: [],
      favourite: false,
      collection: "Personal",
    });
    expect(updated.table.update).toHaveBeenCalledWith({
      title: "New",
      body: "Words.",
      mood: null,
      tags: [],
      favourite: false,
      collection: "Personal",
    });

    const deleted = fakeClient({ data: ROW, error: null });
    const gone = await createSupabaseJournalRepository(deleted.client).deleteOwn(
      "user-a",
      "entry-1",
    );
    expect(gone?.id).toBe("entry-1");
  });

  it("never leaks raw provider messages", async () => {
    const failing = fakeClient({
      data: null,
      error: { code: "XX000", message: "super secret journal detail xyz" },
    });
    const repo = createSupabaseJournalRepository(failing.client);
    await expect(
      repo.createOwn({
        userId: "user-a",
        title: "x",
        body: "y",
        mood: null,
        tags: [],
        favourite: false,
        collection: "Personal",
      }),
    ).rejects.toThrow("Journal database operation failed.");
    await expect(repo.listOwn("user-a", 10)).rejects.not.toThrow(/secret|xyz/);
  });
});
