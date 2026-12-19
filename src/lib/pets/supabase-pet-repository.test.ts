import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { createSupabasePetRepository } from "./supabase-pet-repository";

/** Fake structural client — NO network, NO live project. */

const ROW = {
  user_id: "user-a",
  name: "Mochi",
  pets_given: 2,
  treats_given: 1,
  last_interact_date: "2026-12-16",
  selected_outfit: "spring-sweater",
  selected_background: "sunset-garden",
  selected_decoration: "flower-garland",
  selected_room_object: "plant",
  created_at: "2026-12-16T10:00:00.000Z",
  updated_at: "2026-12-16T11:00:00.000Z",
};

const CUSTOM = {
  outfitId: "spring-sweater",
  backgroundId: "sunset-garden",
  decorationId: "flower-garland",
  roomObjectId: "plant",
};

function fakeClient(result: {
  data?: unknown;
  error?: { code?: string; message?: string } | null;
}) {
  const builder = {
    select: vi.fn(() => builder),
    insert: vi.fn(() => builder),
    update: vi.fn(() => builder),
    delete: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    single: vi.fn(async () => result),
    maybeSingle: vi.fn(async () => result),
  };
  const rpcSingle = vi.fn(async () => result);
  const rpc = vi.fn(() => ({ single: rpcSingle }));
  const client = {
    from: vi.fn(() => builder),
    rpc,
  } as unknown as SupabaseClient;
  return { client, builder, rpc, rpcSingle };
}

describe("Supabase pet repository (fake client, no network)", () => {
  it("create inserts full record and maps the row", async () => {
    const { client, builder } = fakeClient({ data: ROW, error: null });
    const repo = createSupabasePetRepository(client);
    const saved = await repo.createOwn({
      userId: "user-a",
      name: "Mochi",
      petsGiven: 2,
      treatsGiven: 1,
      lastInteractDate: "2026-12-16",
      ...CUSTOM,
    });
    expect(builder.insert).toHaveBeenCalledWith({
      user_id: "user-a",
      name: "Mochi",
      pets_given: 2,
      treats_given: 1,
      last_interact_date: "2026-12-16",
      selected_outfit: "spring-sweater",
      selected_background: "sunset-garden",
      selected_decoration: "flower-garland",
      selected_room_object: "plant",
    });
    expect(saved).toMatchObject({
      userId: "user-a",
      petsGiven: 2,
      outfitId: "spring-sweater",
      backgroundId: "sunset-garden",
      updatedAt: ROW.updated_at,
    });
  });

  it("get scopes by user_id; interaction/treat go through RPCs", async () => {
    const { client, builder, rpc } = fakeClient({ data: ROW, error: null });
    const repo = createSupabasePetRepository(client);

    expect((await repo.getOwn("user-a"))?.name).toBe("Mochi");
    expect(builder.eq).toHaveBeenCalledWith("user_id", "user-a");

    await repo.recordInteractionOwn("user-a", "2026-12-16");
    expect(rpc).toHaveBeenCalledWith("record_pet_interaction", {
      p_date: "2026-12-16",
    });

    await repo.recordTreatOwn("user-a");
    expect(rpc).toHaveBeenCalledWith("record_pet_treat", {});
  });

  it("missing maps to null; provider errors stay generic (no raw leak)", async () => {
    const missing = fakeClient({ data: null, error: null });
    expect(
      await createSupabasePetRepository(missing.client).getOwn("user-a"),
    ).toBeNull();

    const failing = fakeClient({
      data: null,
      error: { code: "XX000", message: "super secret pet detail xyz" },
    });
    const repo = createSupabasePetRepository(failing.client);
    await expect(
      repo.createOwn({
        userId: "user-a",
        name: "Mochi",
        petsGiven: 0,
        treatsGiven: 0,
        lastInteractDate: null,
        outfitId: "none",
        backgroundId: "meadow",
        decorationId: "none",
        roomObjectId: "none",
      }),
    ).rejects.toThrow("Pet database operation failed.");
    await expect(repo.recordTreatOwn("user-a")).rejects.not.toThrow(/secret|xyz/);
  });
});
