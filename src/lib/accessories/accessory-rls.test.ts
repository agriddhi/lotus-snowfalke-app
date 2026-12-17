import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

function migration(file: string): string {
  return readFileSync(join(process.cwd(), "supabase/migrations", file), "utf8");
}

const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";
const TODAY = "2026-12-16";

let db: PGlite;

async function asUser(
  userId: string | null,
  role: "authenticated" | "anon" = "authenticated",
) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
    userId ?? "",
  ]);
  await db.exec(`set role ${role}`);
}

type SpendRow = { spent: boolean; already_owned: boolean; delta: number };

async function spend(accessoryId: string): Promise<SpendRow> {
  const result = await db.query<SpendRow>(
    "select (s).spent as spent, (s).already_owned as already_owned, (s).delta as delta from public.spend_accessory($1, $2) s",
    [accessoryId, `accessory:${accessoryId}`],
  );
  return result.rows[0];
}

async function earn50(user: string) {
  await db.query("select * from public.award_points('daily_checkin', $1::date, $2)", [
    TODAY,
    `checkin:${TODAY}`,
  ]);
  for (let i = 0; i < 8; i += 1) {
    await db.query("select * from public.award_points('habit_completion', $1::date, $2)", [
      TODAY,
      `habit:h${i}:${TODAY}`,
    ]);
  }
  void user;
}

describe.sequential("accessories spending: actual PostgreSQL RPCs + RLS", () => {
  beforeAll(async () => {
    db = new PGlite();

    await db.exec(`
      create schema auth;
      create table auth.users (id uuid primary key);
      create or replace function auth.uid()
      returns uuid
      language sql
      stable
      as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      create role anon;
      create role authenticated;
      grant execute on function auth.uid() to anon, authenticated;
    `);

    await db.exec(migration("20261216000000_phase3_check_ins.sql"));
    await db.exec(migration("20261216000001_phase3_journal_entries.sql"));
    await db.exec(migration("20261216000002_phase3_habits.sql"));
    await db.exec(migration("20261216000003_phase3_pet.sql"));
    await db.exec(migration("20261216000004_phase3_points_badges.sql"));
    await db.exec(migration("20261216000005_phase3_accessories.sql"));
    // PGlite WASM initialization can exceed Vitest's default 10s hook limit.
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

  it("catalogue is readable by signed-in users (4 priced items)", async () => {
    await asUser(userA);
    const rows = await db.query<{ id: string; price: number }>(
      "select id, price from public.accessory_definitions order by price",
    );
    expect(rows.rows).toEqual([
      { id: "star-clip", price: 50 },
      { id: "bow", price: 80 },
      { id: "scarf", price: 120 },
      { id: "crown", price: 250 },
    ]);
  });

  it("spends atomically: balance debited once, ownership recorded, replay is free", async () => {
    await asUser(userA);
    await earn50(userA);

    const first = await spend("star-clip");
    expect(first).toMatchObject({ spent: true, already_owned: false, delta: -50 });

    const balance = await db.query<{ balance: string }>(
      "select public.get_points_balance()::text as balance",
    );
    expect(balance.rows[0].balance).toBe("0");

    const replay = await spend("star-clip");
    expect(replay).toMatchObject({ spent: false, already_owned: true });

    const ledgerCount = await db.query<{ n: string }>(
      "select count(*)::text as n from public.points_ledger where user_id = $1 and reason = 'accessory_purchase'",
      [userA],
    );
    expect(ledgerCount.rows[0].n).toBe("1");

    const owned = await db.query<{ accessory_id: string }>(
      "select accessory_id from public.user_accessories where user_id = $1",
      [userA],
    );
    expect(owned.rows).toEqual([{ accessory_id: "star-clip" }]);
  });

  it("insufficient balance and unknown accessories are rejected in SQL", async () => {
    await asUser(userB);
    await expect(spend("crown")).rejects.toThrow(/insufficient points/i);
    await expect(spend("not-real")).rejects.toThrow(/unknown accessory/i);
    const owned = await db.query(
      "select accessory_id from public.user_accessories where user_id = $1",
      [userB],
    );
    expect(owned.rows).toHaveLength(0);
  });

  it("ownership is owner-readable only; direct inserts are denied", async () => {
    await asUser(userA);
    await earn50(userA);
    await spend("star-clip");

    await asUser(userB);
    expect(
      (await db.query("select accessory_id from public.user_accessories where user_id = $1", [
        userA,
      ])).rows,
    ).toHaveLength(0);
    await expect(
      db.query(
        "insert into public.user_accessories (user_id, accessory_id) values ($1, 'bow')",
        [userB],
      ),
    ).rejects.toThrow();
  });

  it("anonymous cannot read catalogue/ownership or execute spending", async () => {
    await asUser(userA);
    await earn50(userA);
    await spend("star-clip");

    await asUser(null, "anon");
    await expect(
      db.query("select id from public.accessory_definitions"),
    ).rejects.toThrow();
    await expect(
      db.query("select accessory_id from public.user_accessories"),
    ).rejects.toThrow();
    await expect(spend("bow")).rejects.toThrow();
  });
});
