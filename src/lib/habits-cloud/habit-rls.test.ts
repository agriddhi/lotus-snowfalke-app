import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261216000002_phase3_habits.sql",
  ),
  "utf8",
);

const fieldsMigration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261216000007_phase3_habit_fields.sql",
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

async function insertHabit(userId: string, name = "Read 20m") {
  return db.query<{ id: string }>(
    "insert into public.habits (user_id, name) values ($1, $2) returning id",
    [userId, name],
  );
}

type HabitRow = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
};

describe.sequential("Supabase-compatible habits schema + actual PostgreSQL RLS", () => {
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
    await db.exec(fieldsMigration);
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

  it("own habit + completion CRUD works", async () => {
    expect(await db.query("select to_regclass('public.habits') as name")).toMatchObject({
      rows: [{ name: "habits" }],
    });
    expect(
      await db.query("select to_regclass('public.habit_completions') as name"),
    ).toMatchObject({ rows: [{ name: "habit_completions" }] });

    await asUser(userA);
    const habit = await insertHabit(userA);
    const habitId = habit.rows[0].id;

    await db.query(
      "insert into public.habit_completions (habit_id, completion_date) values ($1, '2026-12-16')",
      [habitId],
    );
    const found = await db.query<HabitRow>(
      "select id, user_id, name, created_at::text as created_at, updated_at::text as updated_at from public.habits where user_id = $1",
      [userA],
    );
    expect(found.rows).toHaveLength(1);
    expect(found.rows[0].name).toBe("Read 20m");

    await db.query("update public.habits set name = 'Read 30m' where id = $1", [habitId]);
    await db.query(
      "delete from public.habit_completions where habit_id = $1 and completion_date = '2026-12-16'",
      [habitId],
    );
    const completions = await db.query(
      "select id from public.habit_completions where habit_id = $1",
      [habitId],
    );
    expect(completions.rows).toHaveLength(0);

    await db.query("delete from public.habits where id = $1", [habitId]);
    const habits = await db.query("select id from public.habits where user_id = $1", [
      userA,
    ]);
    expect(habits.rows).toHaveLength(0);
  });

  it("user B cannot access user A's habits or completions", async () => {
    await asUser(userA);
    const habit = await insertHabit(userA);
    const habitId = habit.rows[0].id;
    await db.query(
      "insert into public.habit_completions (habit_id, completion_date) values ($1, '2026-12-16')",
      [habitId],
    );

    await asUser(userB);
    expect(
      (await db.query("select id from public.habits where user_id = $1", [userA])).rows,
    ).toHaveLength(0);
    expect(
      (await db.query("select id from public.habit_completions where habit_id = $1", [
        habitId,
      ])).rows,
    ).toHaveLength(0);

    await expect(insertHabit(userA, "Forged habit")).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.habit_completions (habit_id, completion_date) values ($1, '2026-12-15')",
        [habitId],
      ),
    ).rejects.toThrow();

    const updated = await db.query<HabitRow>(
      "update public.habits set name = 'Hijacked' where id = $1 returning id",
      [habitId],
    );
    expect(updated.rows).toHaveLength(0);
    const deletedCompletion = await db.query<HabitRow>(
      "delete from public.habit_completions where habit_id = $1 returning id",
      [habitId],
    );
    expect(deletedCompletion.rows).toHaveLength(0);
    const deletedHabit = await db.query<HabitRow>(
      "delete from public.habits where id = $1 returning id",
      [habitId],
    );
    expect(deletedHabit.rows).toHaveLength(0);

    // B's own same-named habit still works.
    await insertHabit(userB, "Read 20m");
  });

  it("anonymous role has no access", async () => {
    await asUser(userA);
    await insertHabit(userA);

    await asUser(null, "anon");
    await expect(
      db.query("select id from public.habits where user_id = $1", [userA]),
    ).rejects.toThrow();
    await expect(insertHabit(userB, "Nope")).rejects.toThrow();
  });

  it("enforces name checks and one completion per habit per day; delete cascades", async () => {
    await asUser(userA);
    await expect(insertHabit(userA, "   ")).rejects.toThrow();
    await expect(insertHabit(userA, "x".repeat(81))).rejects.toThrow();

    const habit = await insertHabit(userA);
    const habitId = habit.rows[0].id;
    await db.query(
      "insert into public.habit_completions (habit_id, completion_date) values ($1, '2026-12-16')",
      [habitId],
    );
    await expect(
      db.query(
        "insert into public.habit_completions (habit_id, completion_date) values ($1, '2026-12-16')",
        [habitId],
      ),
    ).rejects.toThrow(/duplicate|unique/i);

    await db.query("delete from public.habits where id = $1", [habitId]);
    await db.exec("reset role"); // table owner: raw count proves cascade
    const raw = await db.query<{ n: string }>(
      "select count(*)::text as n from public.habit_completions",
    );
    expect(raw.rows[0].n).toBe("0");
  });

  it("server controls habit timestamps; created_at immutable on update", async () => {
    await asUser(userA);
    const inserted = await db.query<HabitRow>(
      `insert into public.habits (user_id, name, created_at, updated_at)
       values ($1, 'Read',
         timestamptz '2000-01-01 00:00:00+00', timestamptz '2000-01-01 00:00:00+00')
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(inserted.rows[0].created_at.startsWith("2000-")).toBe(false);

    const updated = await db.query<HabitRow>(
      `update public.habits
       set created_at = timestamptz '2000-01-01 00:00:00+00', name = 'Read more'
       where user_id = $1
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(updated.rows[0].created_at).toBe(inserted.rows[0].created_at);
    expect(updated.rows[0].updated_at.startsWith("2000-")).toBe(false);
  });

  it("M5 fields: category/frequency/scheduled_days/reminder round-trip and validate", async () => {
    await asUser(userA);
    const inserted = await db.query<{
      category: string;
      frequency: string;
      scheduled_days: number[];
      reminder_time: string | null;
    }>(
      `insert into public.habits (user_id, name, category, frequency, scheduled_days, reminder_time)
       values ($1, 'Gym', 'health', 'weekly', array[1,3,5], '07:30')
       returning category, frequency, scheduled_days, reminder_time`,
      [userA],
    );
    expect(inserted.rows[0]).toEqual({
      category: "health",
      frequency: "weekly",
      scheduled_days: [1, 3, 5],
      reminder_time: "07:30",
    });

    // Defaults for rows inserted without the new fields.
    const plain = await insertHabit(userA, "Plain");
    const defaulted = await db.query<{
      category: string;
      frequency: string;
      scheduled_days: number[];
      reminder_time: string | null;
    }>(
      "select category, frequency, scheduled_days, reminder_time from public.habits where id = $1",
      [plain.rows[0].id],
    );
    expect(defaulted.rows[0]).toEqual({
      category: "personal-care",
      frequency: "daily",
      scheduled_days: [],
      reminder_time: null,
    });

    await expect(
      db.query(
        "insert into public.habits (user_id, name, category) values ($1, 'X', 'bogus')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.habits (user_id, name, frequency) values ($1, 'X', 'hourly')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.habits (user_id, name, scheduled_days) values ($1, 'X', array[9])",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.habits (user_id, name, reminder_time) values ($1, 'X', '25:00')",
        [userA],
      ),
    ).rejects.toThrow();
  });
});
