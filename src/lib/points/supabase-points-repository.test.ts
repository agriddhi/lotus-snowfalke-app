import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { createSupabasePointsRepository } from "./supabase-points-repository";

/** Fake structural client — NO network, NO live project. */

const LEDGER_ROWS = [
  {
    id: "ledger-1",
    user_id: "user-a",
    delta: 10,
    reason: "daily_checkin",
    reference_date: "2026-12-16",
    created_at: "2026-12-16T12:00:00.000Z",
  },
];

function fakeClient(results: {
  award?: { data?: unknown; error?: { code?: string; message?: string } | null };
  badges?: { data?: unknown; error?: { code?: string; message?: string } | null };
  balance?: { data?: unknown; error?: { code?: string; message?: string } | null };
  ledger?: { data?: unknown; error?: { code?: string; message?: string } | null };
  badgeRows?: { data?: unknown; error?: { code?: string; message?: string } | null };
}) {
  const awardResult = results.award ?? {
    data: {
      awarded: true,
      entry_id: "ledger-1",
      delta: 10,
      reason: "daily_checkin",
      reference_date: "2026-12-16",
      created_at: "2026-12-16T12:00:00.000Z",
    },
    error: null,
  };
  const badgesResult = results.badges ?? { data: ["first-steps"], error: null };
  const balanceResult = results.balance ?? { data: 10, error: null };

  const rpc = vi.fn((fn: string) => {
    const result =
      fn === "award_points"
        ? awardResult
        : fn === "award_eligible_badges"
          ? badgesResult
          : balanceResult;
    return {
      single: vi.fn(async () => result),
      then: (resolve: (value: unknown) => void) => resolve(result),
    };
  });

  const ledgerBuilder = {
    select: vi.fn(() => ledgerBuilder),
    eq: vi.fn(() => ledgerBuilder),
    order: vi.fn(() => ledgerBuilder),
    limit: vi.fn(async () => results.ledger ?? { data: LEDGER_ROWS, error: null }),
  };
  const badgeBuilder = {
    select: vi.fn(() => badgeBuilder),
    eq: vi.fn(() => badgeBuilder),
    order: vi.fn(
      async () =>
        results.badgeRows ?? {
          data: [{ badge_id: "first-steps", earned_at: "2026-12-16T12:00:00.000Z" }],
          error: null,
        },
    ),
  };
  const client = {
    from: vi.fn((table: string) =>
      table === "points_ledger" ? ledgerBuilder : badgeBuilder,
    ),
    rpc,
  } as unknown as SupabaseClient;
  return { client, rpc, ledgerBuilder, badgeBuilder };
}

describe("Supabase points repository (fake client, no network)", () => {
  it("awardOwn calls the RPC with exact args and maps the outcome", async () => {
    const { client, rpc } = fakeClient({});
    const repo = createSupabasePointsRepository(client);
    const outcome = await repo.awardOwn("user-a", {
      reason: "daily_checkin",
      referenceDate: "2026-12-16",
      idempotencyKey: "checkin:2026-12-16",
    });
    expect(rpc).toHaveBeenCalledWith("award_points", {
      p_reason: "daily_checkin",
      p_reference_date: "2026-12-16",
      p_idempotency_key: "checkin:2026-12-16",
    });
    expect(outcome).toEqual({
      awarded: true,
      entryId: "ledger-1",
      delta: 10,
      reason: "daily_checkin",
      referenceDate: "2026-12-16",
      createdAt: "2026-12-16T12:00:00.000Z",
    });
  });

  it("balance + badges RPCs map results", async () => {
    const { client, rpc } = fakeClient({});
    const repo = createSupabasePointsRepository(client);
    expect(await repo.getBalanceOwn("user-a")).toBe(10);
    expect(rpc).toHaveBeenCalledWith("get_points_balance", {});
    expect(await repo.awardBadgesOwn("user-a")).toEqual(["first-steps"]);
    expect(rpc).toHaveBeenCalledWith("award_eligible_badges", {});
  });

  it("list queries scope by user, order newest, and map rows", async () => {
    const { client, ledgerBuilder, badgeBuilder } = fakeClient({});
    const repo = createSupabasePointsRepository(client);
    const entries = await repo.listOwn("user-a", 20);
    expect(ledgerBuilder.eq).toHaveBeenCalledWith("user_id", "user-a");
    expect(ledgerBuilder.order).toHaveBeenCalledWith("created_at", {
      ascending: false,
    });
    expect(entries[0]).toMatchObject({ delta: 10, reason: "daily_checkin" });

    const badges = await repo.listBadgesOwn("user-a");
    expect(badgeBuilder.eq).toHaveBeenCalledWith("user_id", "user-a");
    expect(badges[0]).toEqual({
      badgeId: "first-steps",
      earnedAt: "2026-12-16T12:00:00.000Z",
    });
  });

  it("provider errors stay generic for every operation", async () => {
    const failing = fakeClient({
      award: { data: null, error: { code: "XX000", message: "secret points detail xyz" } },
      badges: { data: null, error: { code: "XX000", message: "secret xyz" } },
      balance: { data: null, error: { code: "XX000", message: "secret xyz" } },
      ledger: { data: null, error: { code: "XX000", message: "secret xyz" } },
      badgeRows: { data: null, error: { code: "XX000", message: "secret xyz" } },
    });
    const repo = createSupabasePointsRepository(failing.client);
    await expect(
      repo.awardOwn("user-a", {
        reason: "daily_checkin",
        referenceDate: "2026-12-16",
        idempotencyKey: "checkin:2026-12-16",
      }),
    ).rejects.toThrow("Points database operation failed.");
    await expect(repo.getBalanceOwn("user-a")).rejects.not.toThrow(/secret|xyz/);
    await expect(repo.listBadgesOwn("user-a")).rejects.not.toThrow(/secret|xyz/);
  });
});
