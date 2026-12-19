import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(process.cwd(), "supabase/migrations/20261216000010_phase3_budget.sql"),
  "utf8",
);
const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";
let db: PGlite;

async function asUser(userId: string | null, role: "authenticated" | "anon" = "authenticated") {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
  await db.exec(`set role ${role}`);
}

describe.sequential("budget tables: PostgreSQL RLS", () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create schema auth;
      create table auth.users (id uuid primary key);
      create or replace function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create role anon;
      create role authenticated;
      grant execute on function auth.uid() to anon, authenticated;
    `);
    await db.exec(migration);
  }, 120_000);

  beforeEach(async () => {
    await db.exec("reset role");
    await db.exec("truncate table auth.users cascade");
    await db.query("insert into auth.users (id) values ($1), ($2)", [userA, userB]);
  });

  afterAll(async () => {
    if (db) {
      await db.exec("reset role");
      await db.close();
    }
  });

  it("own transaction + savings CRUD works", async () => {
    await asUser(userA);
    const inserted = await db.query<{ id: string }>(
      `insert into public.budget_transactions (user_id, kind, amount_cents, category, note, txn_date)
       values ($1,'expense',1250,'Food','Lunch','2026-12-16') returning id`,
      [userA],
    );
    await db.query(
      "update public.budget_transactions set amount_cents = 2000 where id = $1",
      [inserted.rows[0].id],
    );
    const updated = await db.query<{ amount_cents: number }>(
      "select amount_cents from public.budget_transactions where id = $1",
      [inserted.rows[0].id],
    );
    expect(updated.rows[0].amount_cents).toBe(2000);

    await db.query(
      `insert into public.savings_goals (user_id, target_cents) values ($1, 50000)
       on conflict (user_id) do update set target_cents = excluded.target_cents`,
      [userA],
    );
    const goal = await db.query<{ target_cents: number }>(
      "select target_cents from public.savings_goals where user_id = $1",
      [userA],
    );
    expect(goal.rows[0].target_cents).toBe(50000);

    await db.query("delete from public.budget_transactions where id = $1", [
      inserted.rows[0].id,
    ]);
    const remaining = await db.query(
      "select id from public.budget_transactions where user_id = $1",
      [userA],
    );
    expect(remaining.rows).toHaveLength(0);
  });

  it("user B and anon cannot access A's transactions or savings goal", async () => {
    await asUser(userA);
    await db.query(
      "insert into public.budget_transactions (user_id, kind, amount_cents, category, txn_date) values ($1,'income',100000,'Salary','2026-12-01')",
      [userA],
    );
    await db.query(
      "insert into public.savings_goals (user_id, target_cents) values ($1, 50000)",
      [userA],
    );

    await asUser(userB);
    expect(
      (await db.query("select id from public.budget_transactions where user_id = $1", [userA]))
        .rows,
    ).toHaveLength(0);
    expect(
      (await db.query("select user_id from public.savings_goals where user_id = $1", [userA]))
        .rows,
    ).toHaveLength(0);
    await expect(
      db.query(
        "insert into public.budget_transactions (user_id, kind, amount_cents, category, txn_date) values ($1,'expense',100,'Food','2026-12-16')",
        [userA],
      ),
    ).rejects.toThrow();
    const updated = await db.query(
      "update public.budget_transactions set amount_cents = 1 where user_id = $1 returning id",
      [userA],
    );
    expect(updated.rows).toHaveLength(0);

    await asUser(null, "anon");
    await expect(db.query("select id from public.budget_transactions")).rejects.toThrow();
    await expect(db.query("select user_id from public.savings_goals")).rejects.toThrow();
  });

  it("checks reject bad kind/category/amount and negative savings targets", async () => {
    await asUser(userA);
    await expect(
      db.query(
        "insert into public.budget_transactions (user_id, kind, amount_cents, category, txn_date) values ($1,'lottery',100,'Food','2026-12-16')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.budget_transactions (user_id, kind, amount_cents, category, txn_date) values ($1,'expense',100,'Bogus','2026-12-16')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.budget_transactions (user_id, kind, amount_cents, category, txn_date) values ($1,'expense',0,'Food','2026-12-16')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query("insert into public.savings_goals (user_id, target_cents) values ($1,-5)", [
        userA,
      ]),
    ).rejects.toThrow();
  });
});
