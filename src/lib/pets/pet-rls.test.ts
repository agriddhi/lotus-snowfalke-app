import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261216000003_phase3_pet.sql",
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

async function insertPet(userId: string, name = "Mochi") {
  await db.query("insert into public.pets (user_id, name) values ($1, $2)", [
    userId,
    name,
  ]);
}

type Row = {
  user_id: string;
  name: string;
  pets_given: number;
  treats_given: number;
  last_interact_date: string | null;
  created_at: string;
  updated_at: string;
};

describe.sequential("Supabase-compatible pet schema + actual PostgreSQL RLS", () => {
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

  it("own CRUD works; exactly one pet per user", async () => {
    expect(await db.query("select to_regclass('public.pets') as name")).toMatchObject({
      rows: [{ name: "pets" }],
    });

    await asUser(userA);
    await insertPet(userA);
    await expect(insertPet(userA, "Second")).rejects.toThrow(/duplicate|unique/i);

    await db.query("update public.pets set name = 'Biscuit' where user_id = $1", [userA]);
    const renamed = await db.query<Row>(
      "select name from public.pets where user_id = $1",
      [userA],
    );
    expect(renamed.rows[0].name).toBe("Biscuit");

    await db.query("delete from public.pets where user_id = $1", [userA]);
    const remaining = await db.query("select user_id from public.pets where user_id = $1", [
      userA,
    ]);
    expect(remaining.rows).toHaveLength(0);
  });

  it("user B cannot read, insert-for, update, or delete user A's pet; RPCs only touch caller's pet", async () => {
    await asUser(userA);
    await insertPet(userA);

    await asUser(userB);
    expect(
      (await db.query("select user_id from public.pets where user_id = $1", [userA])).rows,
    ).toHaveLength(0);
    await expect(insertPet(userA, "Forged")).rejects.toThrow();

    const updated = await db.query<Row>(
      "update public.pets set name = 'Hijacked' where user_id = $1 returning user_id",
      [userA],
    );
    expect(updated.rows).toHaveLength(0);
    const deleted = await db.query<Row>(
      "delete from public.pets where user_id = $1 returning user_id",
      [userA],
    );
    expect(deleted.rows).toHaveLength(0);

    // RPC as B before B has a pet: no row exists to touch (null result).
    const noPet = await db.query<Row>(
      "select (record_pet_interaction('2026-12-16')).user_id as user_id",
    );
    expect(noPet.rows[0].user_id).toBeNull();

    // B creates their own pet; RPCs increment only B's row.
    await insertPet(userB, "Biscuit");
    await db.query("select (record_pet_interaction('2026-12-16')).pets_given as pets_given");
    await db.query("select (record_pet_treat()).treats_given as treats_given");

    await asUser(userA);
    const aPet = await db.query<Row>(
      "select pets_given, treats_given from public.pets where user_id = $1",
      [userA],
    );
    expect(aPet.rows[0]).toMatchObject({ pets_given: 0, treats_given: 0 });

    await asUser(userB);
    const bPet = await db.query<Row>(
      "select pets_given, treats_given, last_interact_date::text as last_interact_date from public.pets where user_id = $1",
      [userB],
    );
    expect(bPet.rows[0]).toMatchObject({
      pets_given: 1,
      treats_given: 1,
      last_interact_date: "2026-12-16",
    });
  });

  it("anonymous role has no access (including RPC execute)", async () => {
    await asUser(userA);
    await insertPet(userA);

    await asUser(null, "anon");
    await expect(
      db.query("select user_id from public.pets where user_id = $1", [userA]),
    ).rejects.toThrow();
    await expect(insertPet(userB, "Nope")).rejects.toThrow();
    await expect(
      db.query("select (record_pet_treat()).user_id as user_id"),
    ).rejects.toThrow();
  });

  it("enforces name + counter checks in PostgreSQL", async () => {
    await asUser(userA);
    await expect(insertPet(userA, "   ")).rejects.toThrow();
    await expect(insertPet(userA, "x".repeat(31))).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.pets (user_id, name, pets_given) values ($1, 'Mochi', -1)",
        [userA],
      ),
    ).rejects.toThrow();
  });

  it("server controls timestamps; created_at immutable on update", async () => {
    await asUser(userA);
    const inserted = await db.query<Row>(
      `insert into public.pets (user_id, name, created_at, updated_at)
       values ($1, 'Mochi',
         timestamptz '2000-01-01 00:00:00+00', timestamptz '2000-01-01 00:00:00+00')
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(inserted.rows[0].created_at.startsWith("2000-")).toBe(false);

    const updated = await db.query<Row>(
      `update public.pets
       set created_at = timestamptz '2000-01-01 00:00:00+00', name = 'Biscuit'
       where user_id = $1
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(updated.rows[0].created_at).toBe(inserted.rows[0].created_at);
    expect(updated.rows[0].updated_at.startsWith("2000-")).toBe(false);
  });
});
