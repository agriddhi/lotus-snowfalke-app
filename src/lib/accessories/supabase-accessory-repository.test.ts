import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import {
  InsufficientPointsError,
} from "./accessory-service";
import { createSupabaseAccessoryRepository } from "./supabase-accessory-repository";

/** Fake structural client — NO network, NO live project. */

function fakeClient(results: {
  spend?: { data?: unknown; error?: { code?: string; message?: string } | null };
  balance?: { data?: unknown; error?: { code?: string; message?: string } | null };
  catalogue?: { data?: unknown; error?: { code?: string; message?: string } | null };
  owned?: { data?: unknown; error?: { code?: string; message?: string } | null };
}) {
  const spendResult = results.spend ?? {
    data: {
      spent: true,
      already_owned: false,
      entry_id: "ledger-1",
      delta: -80,
      reason: "accessory_purchase",
      reference_date: "2026-12-16",
      created_at: "2026-12-16T12:00:00.000Z",
    },
    error: null,
  };
  const balanceResult = results.balance ?? { data: 20, error: null };

  const rpc = vi.fn((fn: string) => ({
    single: vi.fn(async () => (fn === "spend_accessory" ? spendResult : balanceResult)),
  }));

  const catalogueBuilder = {
    select: vi.fn(() => catalogueBuilder),
    order: vi.fn(async () =>
      results.catalogue ?? {
        data: [{ id: "bow", name: "Pink Bow", icon: "🎀", price: 80 }],
        error: null,
      },
    ),
  };
  const ownedBuilder = {
    select: vi.fn(() => ownedBuilder),
    eq: vi.fn(() => ownedBuilder),
    order: vi.fn(async () =>
      results.owned ?? {
        data: [{ accessory_id: "bow", purchased_at: "2026-12-16T12:00:00.000Z" }],
        error: null,
      },
    ),
  };
  const client = {
    from: vi.fn((table: string) =>
      table === "accessory_definitions" ? catalogueBuilder : ownedBuilder,
    ),
    rpc,
  } as unknown as SupabaseClient;
  return { client, rpc, catalogueBuilder, ownedBuilder };
}

describe("Supabase accessory repository (fake client, no network)", () => {
  it("purchase calls spend_accessory RPC with the deterministic key and maps outcome", async () => {
    const { client, rpc } = fakeClient({});
    const repo = createSupabaseAccessoryRepository(client);
    const outcome = await repo.purchaseOwn("user-a", "bow", "accessory:bow");
    expect(rpc).toHaveBeenCalledWith("spend_accessory", {
      p_accessory_id: "bow",
      p_idempotency_key: "accessory:bow",
    });
    expect(outcome).toMatchObject({ spent: true, delta: -80, entryId: "ledger-1" });
    expect(await repo.getBalanceOwn("user-a")).toBe(20);
  });

  it("catalogue + owned list map rows and scope owned by user", async () => {
    const { client, catalogueBuilder, ownedBuilder } = fakeClient({});
    const repo = createSupabaseAccessoryRepository(client);
    expect(await repo.listCatalogue()).toEqual([
      { id: "bow", name: "Pink Bow", icon: "🎀", price: 80, kind: "accessory" },
    ]);
    expect(catalogueBuilder.order).toHaveBeenCalledWith("price", {
      ascending: true,
    });
    expect(await repo.listOwnedOwn("user-a")).toEqual([
      { accessoryId: "bow", purchasedAt: "2026-12-16T12:00:00.000Z" },
    ]);
    expect(ownedBuilder.eq).toHaveBeenCalledWith("user_id", "user-a");
  });

  it("maps insufficient-balance RPC errors and sanitizes all others", async () => {
    const insufficient = fakeClient({
      spend: {
        data: null,
        error: { code: "P0001", message: "insufficient points" },
      },
    });
    await expect(
      createSupabaseAccessoryRepository(insufficient.client).purchaseOwn(
        "user-a",
        "crown",
        "accessory:crown",
      ),
    ).rejects.toBeInstanceOf(InsufficientPointsError);

    const failing = fakeClient({
      spend: {
        data: null,
        error: { code: "XX000", message: "super secret accessory detail xyz" },
      },
      catalogue: {
        data: null,
        error: { code: "XX000", message: "secret xyz" },
      },
    });
    const repo = createSupabaseAccessoryRepository(failing.client);
    await expect(repo.purchaseOwn("user-a", "bow", "accessory:bow")).rejects.toThrow(
      "Accessory database operation failed.",
    );
    await expect(repo.listCatalogue()).rejects.not.toThrow(/secret|xyz/);
  });
});
