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

type AwardRow = {
  awarded: boolean;
  entry_id: string | null;
  delta: number;
};

async function award(reason: string, key: string, date = TODAY): Promise<AwardRow> {
  const result = await db.query<AwardRow>(
    "select * from public.award_points($1, $2::date, $3)",
    [reason, date, key],
  );
  return result.rows[0];
}

describe.sequential("points ledger + badges: actual PostgreSQL RPCs + RLS", () => {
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

    // Activity tables the badge function reads, then points migration.
    await db.exec(migration("20261216000000_phase3_check_ins.sql"));
    await db.exec(migration("20261216000001_phase3_journal_entries.sql"));
    await db.exec(migration("20261216000002_phase3_habits.sql"));
    await db.exec(migration("20261216000003_phase3_pet.sql"));
    await db.exec(migration("20261216000004_phase3_points_badges.sql"));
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

  it("seeds exactly the six badge definitions, readable by signed-in users", async () => {
    await asUser(userA);
    const defs = await db.query<{ n: string }>(
      "select count(*)::text as n from public.badge_definitions",
    );
    expect(defs.rows[0].n).toBe("6");
  });

  it("award_points earns once per idempotency key and derives balance", async () => {
    await asUser(userA);

    const first = await award("daily_checkin", `checkin:${TODAY}`);
    expect(first).toMatchObject({ awarded: true, delta: 10 });
    expect(first.entry_id).toBeTruthy();

    const replay = await award("daily_checkin", `checkin:${TODAY}`);
    expect(replay.awarded).toBe(false);
    expect(replay.entry_id).toBe(first.entry_id);

    const habit = await award("habit_completion", `habit:h1:${TODAY}`);
    expect(habit).toMatchObject({ awarded: true, delta: 5 });

    const balance = await db.query<{ balance: string }>(
      "select public.get_points_balance()::text as balance",
    );
    expect(balance.rows[0].balance).toBe("15");

    const count = await db.query<{ n: string }>(
      "select count(*)::text as n from public.points_ledger where user_id = $1",
      [userA],
    );
    expect(count.rows[0].n).toBe("2");
  });

  it("enforces the 50/day earning cap in SQL", async () => {
    await asUser(userA);
    expect((await award("daily_checkin", `checkin:${TODAY}`)).awarded).toBe(true);
    for (let i = 0; i < 8; i += 1) {
      const result = await award("habit_completion", `habit:h${i}:${TODAY}`);
      expect(result.awarded).toBe(true);
    }
    // 10 + 8*5 = 50 reached; next habit award must be denied.
    const capped = await award("habit_completion", `habit:overflow:${TODAY}`);
    expect(capped.awarded).toBe(false);
    expect(capped.delta).toBe(0);
    expect(capped.entry_id).toBeNull();

    // A different reference date earns again.
    expect(
      (await award("daily_checkin", "checkin:2026-12-17", "2026-12-17")).awarded,
    ).toBe(true);
  });

  it("clients cannot forge points: direct ledger inserts and arbitrary balances fail", async () => {
    await asUser(userA);
    await expect(
      db.query(
        "insert into public.points_ledger (user_id, delta, reason, reference_date, idempotency_key) values ($1, 999, 'daily_checkin', $2::date, 'forge:1')",
        [userA, TODAY],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.user_badges (user_id, badge_id) values ($1, 'first-steps')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(award("lottery_win", "lottery:1")).rejects.toThrow();
  });

  it("ledger + badges are owner-only readable; balances are per-user in RPCs", async () => {
    await asUser(userA);
    await award("daily_checkin", `checkin:${TODAY}`);

    await asUser(userB);
    const seenByB = await db.query(
      "select id from public.points_ledger where user_id = $1",
      [userA],
    );
    expect(seenByB.rows).toHaveLength(0);
    const balanceB = await db.query<{ balance: string }>(
      "select public.get_points_balance()::text as balance",
    );
    expect(balanceB.rows[0].balance).toBe("0");

    await award("pet_treat", `treat:${TODAY}`);
    const balanceB2 = await db.query<{ balance: string }>(
      "select public.get_points_balance()::text as balance",
    );
    expect(balanceB2.rows[0].balance).toBe("2");
  });

  it("anonymous role cannot execute earning or read the ledger", async () => {
    await asUser(userA);
    await award("daily_checkin", `checkin:${TODAY}`);

    await asUser(null, "anon");
    await expect(
      db.query("select id from public.points_ledger where user_id = $1", [userA]),
    ).rejects.toThrow();
    await expect(award("daily_checkin", `checkin:${TODAY}`)).rejects.toThrow();
    await expect(
      db.query("select public.get_points_balance()::text as balance"),
    ).rejects.toThrow();
  });

  it("award_eligible_badges grants from real activity only, once", async () => {
    await asUser(userA);

    // No activity yet: nothing earned (pet does not exist either).
    const none = await db.query<{ ids: string[] }>(
      "select public.award_eligible_badges() as ids",
    );
    expect(none.rows[0].ids).toEqual([]);

    // Real check-in row + journal rows drive first-steps/journal-heart/storyteller.
    await db.query(
      "insert into public.check_ins (user_id, checkin_date, mood, energy) values ($1, $2::date, 'calm', 3)",
      [userA, TODAY],
    );
    for (let i = 0; i < 5; i += 1) {
      await db.query(
        "insert into public.journal_entries (user_id, title, body) values ($1, 'T', 'B')",
        [userA],
      );
    }
    await db.query("insert into public.pets (user_id, name) values ($1, 'Mochi')", [
      userA,
    ]);

    const earned = await db.query<{ ids: string[] }>(
      "select public.award_eligible_badges() as ids",
    );
    expect(new Set(earned.rows[0].ids)).toEqual(
      new Set(["first-steps", "journal-heart", "storyteller", "pet-friend"]),
    );

    const again = await db.query<{ ids: string[] }>(
      "select public.award_eligible_badges() as ids",
    );
    expect(again.rows[0].ids).toEqual([]);

    // B sees none of A's badges.
    await asUser(userB);
    const seenByB = await db.query(
      "select badge_id from public.user_badges where user_id = $1",
      [userA],
    );
    expect(seenByB.rows).toHaveLength(0);
  });
});
