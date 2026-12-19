import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(process.cwd(), "supabase/migrations/20261216000009_phase3_rhythm.sql"),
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

describe.sequential("rhythm + period tables: PostgreSQL RLS", () => {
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

  it("own rhythm upsert works; unique per user/day; checks enforce 1-5", async () => {
    await asUser(userA);
    await db.query(
      "insert into public.rhythm_entries (user_id, entry_date, energy, mood, focus, social, sleep_hours) values ($1,'2026-12-16',4,3,5,2,7.5)",
      [userA],
    );
    await expect(
      db.query(
        "insert into public.rhythm_entries (user_id, entry_date, energy) values ($1,'2026-12-16',3)",
        [userA],
      ),
    ).rejects.toThrow(/duplicate|unique/i);
    await expect(
      db.query(
        "insert into public.rhythm_entries (user_id, entry_date, energy) values ($1,'2026-12-15',6)",
        [userA],
      ),
    ).rejects.toThrow();
    const rows = await db.query("select id from public.rhythm_entries where user_id = $1", [
      userA,
    ]);
    expect(rows.rows).toHaveLength(1);
  });

  it("period entries are separate and owner-only; B and anon denied", async () => {
    await asUser(userA);
    await db.query(
      "insert into public.period_entries (user_id, start_date, note) values ($1,'2026-12-01','note')",
      [userA],
    );
    await expect(
      db.query(
        "insert into public.period_entries (user_id, start_date) values ($1,'2026-12-01')",
        [userA],
      ),
    ).rejects.toThrow(/duplicate|unique/i);

    await asUser(userB);
    expect(
      (await db.query("select id from public.period_entries where user_id = $1", [userA])).rows,
    ).toHaveLength(0);
    expect(
      (await db.query("select id from public.rhythm_entries where user_id = $1", [userA])).rows,
    ).toHaveLength(0);
    await expect(
      db.query("insert into public.period_entries (user_id, start_date) values ($1,'2026-12-01')", [
        userA,
      ]),
    ).rejects.toThrow();

    await asUser(null, "anon");
    await expect(db.query("select id from public.period_entries")).rejects.toThrow();
    await expect(db.query("select id from public.rhythm_entries")).rejects.toThrow();
  });
});
