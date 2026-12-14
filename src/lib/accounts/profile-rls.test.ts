import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261208000000_phase2_profiles.sql",
  ),
  "utf8",
);

const timestampHardeningMigration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261208000100_profile_timestamp_guards.sql",
  ),
  "utf8",
);

const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";

let db: PGlite;

async function asUser(userId: string | null, role: "authenticated" | "anon" = "authenticated") {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
    userId ?? "",
  ]);
  await db.exec(`set role ${role}`);
}

async function insertProfile(userId: string, username: string) {
  await db.query("insert into public.profiles (id, username) values ($1, $2)", [
    userId,
    username,
  ]);
}

describe.sequential("Supabase-compatible profile schema + actual PostgreSQL RLS", () => {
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
    await db.exec(timestampHardeningMigration);
    // PGlite WASM initialization can exceed Vitest's default 10s hook limit
    // on this machine; assertions below are unchanged.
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

  it("server controls created_at + updated_at + created_at is immutable", async () => {
    await asUser(userA);

    const insertedResult = await db.query<{
      created_at: string;
      updated_at: string;
    }>(
      `insert into public.profiles (id, username, created_at, updated_at)
       values (
         $1,
         $2,
         timestamptz '2000-01-01 00:00:00+00',
         timestamptz '2000-01-01 00:00:00+00'
       )
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA, "tester"],
    );
    const inserted = insertedResult.rows[0];

    expect(inserted.created_at.startsWith("2000-")).toBe(false);
    expect(inserted.updated_at.startsWith("2000-")).toBe(false);

    const updatedResult = await db.query<{
      created_at: string;
      updated_at: string;
    }>(
      `update public.profiles
       set created_at = timestamptz '2000-01-01 00:00:00+00',
           updated_at = timestamptz '2000-01-01 00:00:00+00'
       where id = $1
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    const updated = updatedResult.rows[0];

    expect(updated.created_at).toBe(inserted.created_at);
    expect(updated.updated_at.startsWith("2000-")).toBe(false);
    expect(updated.updated_at).not.toBe("2000-01-01 00:00:00+00");
  });

  it("migration initializes the profile table + generated lowercase + private + opt-in-off defaults", async () => {
    expect(await db.query("select to_regclass('public.profiles') as name")).toMatchObject({
      rows: [{ name: "profiles" }],
    });

    await asUser(userA);
    await insertProfile(userA, "Tester_123");

    const result = await db.query<{
      username_lower: string;
      profile_visibility: string;
      journal_private: boolean;
      check_ins_private: boolean;
      health_data_opt_in: boolean;
      sensitive_modules_enabled: boolean;
      reminders_enabled: boolean;
      created_at: string;
      updated_at: string;
    }>(
      `select username_lower, profile_visibility, journal_private, check_ins_private,
              health_data_opt_in, sensitive_modules_enabled, reminders_enabled,
              created_at, updated_at
       from public.profiles where id = $1`,
      [userA],
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject({
      username_lower: "tester_123",
      profile_visibility: "private",
      journal_private: true,
      check_ins_private: true,
      health_data_opt_in: false,
      sensitive_modules_enabled: false,
      reminders_enabled: false,
    });
    expect(result.rows[0].created_at).toBeTruthy();
    expect(result.rows[0].updated_at).toBeTruthy();
  });

  it("enforces case-insensitive unique usernames across users", async () => {
    await asUser(userA);
    await insertProfile(userA, "tester");
    await asUser(userB);

    await expect(insertProfile(userB, "TESTER")).rejects.toThrow(
      /duplicate key|unique/i,
    );
  });

  it("rejects invalid + reserved usernames in actual PostgreSQL checks", async () => {
    await asUser(userA);

    for (const username of [
      "ab",
      "a".repeat(25),
      "test er",
      "test-er",
      "test.er",
      "testér",
      "_tester",
      "tester_",
      "test__er",
      " tester",
      "tester ",
      "admin",
      "ADMIN",
      "snowflake",
      "profile",
    ]) {
      await expect(insertProfile(userA, username)).rejects.toThrow();
    }
  });

  it("rejects attempts to enable public visibility in Phase 2", async () => {
    await asUser(userA);
    await expect(
      db.query(
        "insert into public.profiles (id, username, profile_visibility) values ($1, $2, 'public')",
        [userA, "tester"],
      ),
    ).rejects.toThrow(/check|profile_visibility/i);
  });

  it("keeps two synthetic users isolated for read + update + delete + insert + id reassignment", async () => {
    await asUser(userA);
    await insertProfile(userA, "tester_a");
    await asUser(userB);
    await insertProfile(userB, "tester_b");

    const selected = await db.query(
      "select * from public.profiles where id = $1",
      [userA],
    );
    expect(selected.rows).toEqual([]);

    const updated = await db.query<{ id: string }>(
      "update public.profiles set username = 'stolen_name' where id = $1 returning id",
      [userA],
    );
    expect(updated.rows).toEqual([]);

    const privacyUpdated = await db.query<{ id: string }>(
      "update public.profiles set journal_private = false where id = $1 returning id",
      [userA],
    );
    expect(privacyUpdated.rows).toEqual([]);

    const deleted = await db.query<{ id: string }>(
      "delete from public.profiles where id = $1 returning id",
      [userA],
    );
    expect(deleted.rows).toEqual([]);

    await expect(
      db.query("insert into public.profiles (id, username) values ($1, $2)", [
        userA,
        "other_name",
      ]),
    ).rejects.toThrow(/row-level security|policy|check/i);

    await expect(
      db.query("update public.profiles set id = $1 where id = $2", [
        userA,
        userB,
      ]),
    ).rejects.toThrow(/row-level security|policy|check|duplicate/i);
  });

  it("allows only own read + update + delete", async () => {
    await asUser(userA);
    await insertProfile(userA, "tester_a");

    const updated = await db.query<{ id: string; journal_private: boolean }>(
      `update public.profiles
       set journal_private = false
       where id = $1
       returning id, journal_private`,
      [userA],
    );
    expect(updated.rows).toEqual([{ id: userA, journal_private: false }]);

    const deleted = await db.query<{ id: string }>(
      "delete from public.profiles where id = $1 returning id",
      [userA],
    );
    expect(deleted.rows).toEqual([{ id: userA }]);
  });

  it("denies anonymous profile access", async () => {
    await asUser(userA);
    await insertProfile(userA, "tester_a");
    await asUser(null, "anon");

    await expect(db.query("select * from public.profiles")).rejects.toThrow(
      /permission denied/i,
    );
    await expect(insertProfile(userA, "other_name")).rejects.toThrow(
      /permission denied/i,
    );
  });
});
