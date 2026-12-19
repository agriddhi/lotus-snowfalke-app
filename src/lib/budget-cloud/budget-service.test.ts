import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import {
  BudgetAuthorizationError,
  BudgetNotFoundError,
  BudgetValidationError,
  createOwnTransaction,
  deleteOwnTransaction,
  getOwnSavingsGoal,
  listOwnTransactions,
  setOwnSavingsGoal,
  updateOwnTransaction,
  type BudgetRepository,
  type SavedTransaction,
} from "./budget-service";
import { createSupabaseBudgetRepository } from "./supabase-budget-repository";

const USER = "user-a";
const OTHER = "user-b";

class FakeBudgetRepository implements BudgetRepository {
  rows = new Map<string, SavedTransaction>();
  savingsTargetCents = 0;
  createCalls = 0;

  async createOwn(record: Parameters<BudgetRepository["createOwn"]>[0]) {
    this.createCalls += 1;
    const saved: SavedTransaction = {
      ...record,
      id: `txn-${this.rows.size + 1}`,
      createdAt: "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T10:00:00.000Z",
    };
    this.rows.set(saved.id, saved);
    return saved;
  }

  async updateOwn(userId: string, id: string, changes: Parameters<BudgetRepository["updateOwn"]>[2]) {
    const existing = this.rows.get(id);
    if (!existing || existing.userId !== userId) return null;
    const updated = { ...existing, ...changes, updatedAt: "2026-12-16T11:00:00.000Z" };
    this.rows.set(id, updated);
    return updated;
  }

  async deleteOwn(userId: string, id: string) {
    const existing = this.rows.get(id);
    if (!existing || existing.userId !== userId) return null;
    this.rows.delete(id);
    return existing;
  }

  async listOwn(userId: string, limit: number) {
    return [...this.rows.values()].filter((r) => r.userId === userId).slice(0, limit);
  }

  async getSavingsGoalOwn() {
    return this.savingsTargetCents === 0
      ? null
      : { targetCents: this.savingsTargetCents };
  }

  async setSavingsGoalOwn(_userId: string, targetCents: number) {
    this.savingsTargetCents = targetCents;
    return { targetCents };
  }
}

const expense = {
  kind: "expense",
  amountCents: 1250,
  category: "Food",
  note: " Lunch ",
  date: "2026-12-16",
};

describe("budget service", () => {
  it("creates trimmed transactions under the owner", async () => {
    const repo = new FakeBudgetRepository();
    const saved = await createOwnTransaction(USER, expense, repo);
    expect(saved).toMatchObject({ userId: USER, note: "Lunch", amountCents: 1250 });
  });

  it("validates kind/category/amount/date without touching repo", async () => {
    const repo = new FakeBudgetRepository();
    for (const bad of [
      { ...expense, kind: "lottery" },
      { ...expense, category: "Salary" },
      { ...expense, amountCents: 0 },
      { ...expense, amountCents: 12.5 },
      { ...expense, date: "2026-02-31" },
    ]) {
      await expect(createOwnTransaction(USER, bad, repo)).rejects.toBeInstanceOf(
        BudgetValidationError,
      );
    }
    await expect(createOwnTransaction("", expense, repo)).rejects.toBeInstanceOf(
      BudgetAuthorizationError,
    );
    expect(repo.createCalls).toBe(0);
  });

  it("updates, deletes, lists own only; missing is NotFound", async () => {
    const repo = new FakeBudgetRepository();
    const created = await createOwnTransaction(USER, expense, repo);
    await createOwnTransaction(OTHER, expense, repo);

    const updated = await updateOwnTransaction(
      USER,
      created.id,
      { ...expense, amountCents: 2000, category: "Transport" },
      repo,
    );
    expect(updated).toMatchObject({ amountCents: 2000, category: "Transport" });

    expect(await listOwnTransactions(USER, repo)).toHaveLength(1);
    await expect(updateOwnTransaction(OTHER, created.id, expense, repo)).rejects.toBeInstanceOf(
      BudgetNotFoundError,
    );
    await deleteOwnTransaction(USER, created.id, repo);
    await expect(deleteOwnTransaction(USER, created.id, repo)).rejects.toBeInstanceOf(
      BudgetNotFoundError,
    );
  });

  it("savings goal defaults 0, sets and validates", async () => {
    const repo = new FakeBudgetRepository();
    expect(await getOwnSavingsGoal(USER, repo)).toBe(0);
    expect(await setOwnSavingsGoal(USER, 50000, repo)).toBe(50000);
    expect(await getOwnSavingsGoal(USER, repo)).toBe(50000);
    await expect(setOwnSavingsGoal(USER, -1, repo)).rejects.toBeInstanceOf(
      BudgetValidationError,
    );
  });
});

describe("Supabase budget adapter (fake client)", () => {
  const ROW = {
    id: "txn-1",
    user_id: "user-a",
    kind: "expense",
    amount_cents: 1250,
    category: "Food",
    note: "Lunch",
    txn_date: "2026-12-16",
    created_at: "2026-12-16T10:00:00.000Z",
    updated_at: "2026-12-16T10:00:00.000Z",
  };

  function fake(result: { data?: unknown; error?: { code?: string; message?: string } | null }) {
    const builder = {
      select: vi.fn(() => builder),
      insert: vi.fn(() => builder),
      upsert: vi.fn(() => builder),
      update: vi.fn(() => builder),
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

  it("create inserts cents/category/date and maps the row", async () => {
    const { client, builder } = fake({ data: ROW, error: null });
    const repo = createSupabaseBudgetRepository(client);
    const saved = await repo.createOwn({
      userId: USER,
      kind: "expense",
      amountCents: 1250,
      category: "Food",
      note: "Lunch",
      date: "2026-12-16",
    });
    expect(builder.insert).toHaveBeenCalledWith({
      user_id: USER,
      kind: "expense",
      amount_cents: 1250,
      category: "Food",
      note: "Lunch",
      txn_date: "2026-12-16",
    });
    expect(saved).toMatchObject({ id: "txn-1", amountCents: 1250, date: "2026-12-16" });
  });

  it("savings goal upserts on user_id; errors stay generic", async () => {
    const { client, builder } = fake({
      data: { user_id: "user-a", target_cents: 50000 },
      error: null,
    });
    const repo = createSupabaseBudgetRepository(client);
    expect(await repo.setSavingsGoalOwn(USER, 50000)).toEqual({ targetCents: 50000 });
    expect(builder.upsert).toHaveBeenCalledWith(
      { user_id: USER, target_cents: 50000 },
      { onConflict: "user_id" },
    );

    const failing = fake({
      data: null,
      error: { code: "XX000", message: "secret budget detail xyz" },
    });
    await expect(
      createSupabaseBudgetRepository(failing.client).listOwn(USER, 10),
    ).rejects.toThrow("Budget database operation failed.");
  });
});
