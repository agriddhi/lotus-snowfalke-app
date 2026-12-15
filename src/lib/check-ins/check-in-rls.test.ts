import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261216000000_phase3_check_ins.sql",
  ),
  "utf8",
);

const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";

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

async function insertCheckIn(userId: string, date = "2026-12-16") {
  await db.query(
    `insert into public.check_ins (user_id, checkin_date, mood, energy, kind_step, note)
     values ($1, $2, 'calm', 3, 'Drink water', 'Slow morning.')`,
    [userId, date],
  );
}

type Row = {
  id: string;
  user_id: string;
  checkin_date: string;
  mood: string;
  energy: number;
  created_at: string;
  updated_at: string;
};

describe.sequential("Supabase-compatible check-in schema + actual PostgreSQL RLS", () => {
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

    await db.exec(migration);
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

  it("own insert/select/update/delete works; table + RLS exist", async () => {
    expect(await db.query("select to_regclass('public.check_ins') as name")).toMatchObject({
      rows: [{ name: "check_ins" }],
    });

    await asUser(userA);
    await insertCheckIn(userA);

    const found = await db.query<Row>(
      "select id, user_id, checkin_date::text as checkin_date, mood, energy, created_at::text as created_at, updated_at::text as updated_at from public.check_ins where user_id = $1",
      [userA],
    );
    expect(found.rows).toHaveLength(1);
    expect(found.rows[0]).toMatchObject({
      user_id: userA,
      checkin_date: "2026-12-16",
      mood: "calm",
      energy: 3,
    });

    await db.query(
      "update public.check_ins set mood = 'happy' where user_id = $1 and checkin_date = '2026-12-16'",
      [userA],
    );
    const updated = await db.query<Row>(
      "select mood from public.check_ins where user_id = $1",
      [userA],
    );
    expect(updated.rows[0].mood).toBe("happy");

    await db.query(
      "delete from public.check_ins where user_id = $1 and checkin_date = '2026-12-16'",
      [userA],
    );
    const afterDelete = await db.query(
      "select id from public.check_ins where user_id = $1",
      [userA],
    );
    expect(afterDelete.rows).toHaveLength(0);
  });

  it("user B cannot read, insert-for, update, or delete user A's check-in", async () => {
    await asUser(userA);
    await insertCheckIn(userA);

    await asUser(userB);
    const seenByB = await db.query(
      "select id from public.check_ins where user_id = $1",
      [userA],
    );
    expect(seenByB.rows).toHaveLength(0);

    await expect(insertCheckIn(userA, "2026-12-15")).rejects.toThrow();

    const updatedByB = await db.query<Row>(
      "update public.check_ins set mood = 'tired' where user_id = $1 returning id",
      [userA],
    );
    expect(updatedByB.rows).toHaveLength(0);

    const deletedByB = await db.query<Row>(
      "delete from public.check_ins where user_id = $1 returning id",
      [userA],
    );
    expect(deletedByB.rows).toHaveLength(0);

    // A's row is untouched; B can still save their own same-day check-in.
    await insertCheckIn(userB, "2026-12-16");
    const both = await db.query("select user_id from public.check_ins order by user_id");
    expect(both.rows).toHaveLength(1); // B sees only their own under RLS
  });

  it("anonymous role has no access", async () => {
    await asUser(userA);
    await insertCheckIn(userA);

    await asUser(null, "anon");
    await expect(
      db.query("select id from public.check_ins where user_id = $1", [userA]),
    ).rejects.toThrow();
    await expect(insertCheckIn(userB, "2026-12-15")).rejects.toThrow();
  });

  it("enforces one row per user per day; upsert updates that single row", async () => {
    await asUser(userA);
    await insertCheckIn(userA, "2026-12-16");

    await expect(insertCheckIn(userA, "2026-12-16")).rejects.toThrow(/duplicate|unique/i);

    const upserted = await db.query<Row>(
      `insert into public.check_ins (user_id, checkin_date, mood, energy)
       values ($1, '2026-12-16', 'excited', 5)
       on conflict (user_id, checkin_date)
       do update set mood = excluded.mood, energy = excluded.energy
       returning id, mood, energy`,
      [userA],
    );
    expect(upserted.rows).toHaveLength(1);
    expect(upserted.rows[0]).toMatchObject({ mood: "excited", energy: 5 });

    const count = await db.query<{ n: string }>(
      "select count(*)::text as n from public.check_ins where user_id = $1",
      [userA],
    );
    expect(count.rows[0].n).toBe("1");
  });

  it("enforces mood, energy, and text-length checks in PostgreSQL", async () => {
    await asUser(userA);
    await expect(
      db.query(
        "insert into public.check_ins (user_id, checkin_date, mood, energy) values ($1, '2026-12-16', 'angry', 3)",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.check_ins (user_id, checkin_date, mood, energy) values ($1, '2026-12-16', 'calm', 6)",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.check_ins (user_id, checkin_date, mood, energy, note) values ($1, '2026-12-16', 'calm', 3, repeat('x', 1001))",
        [userA],
      ),
    ).rejects.toThrow();
  });

  it("server controls timestamps; created_at immutable on update", async () => {
    await asUser(userA);
    const inserted = await db.query<Row>(
      `insert into public.check_ins
         (user_id, checkin_date, mood, energy, created_at, updated_at)
       values ($1, '2026-12-16', 'calm', 3,
         timestamptz '2000-01-01 00:00:00+00', timestamptz '2000-01-01 00:00:00+00')
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(inserted.rows[0].created_at.startsWith("2000-")).toBe(false);
    expect(inserted.rows[0].updated_at.startsWith("2000-")).toBe(false);

    const updated = await db.query<Row>(
      `update public.check_ins
       set created_at = timestamptz '2000-01-01 00:00:00+00',
           mood = 'happy'
       where user_id = $1
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(updated.rows[0].created_at).toBe(inserted.rows[0].created_at);
    expect(updated.rows[0].updated_at.startsWith("2000-")).toBe(false);
  });
});
