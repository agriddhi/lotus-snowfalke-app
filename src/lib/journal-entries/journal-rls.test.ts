import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261216000001_phase3_journal_entries.sql",
  ),
  "utf8",
);

const fieldsMigration = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261216000006_phase3_journal_fields.sql",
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

async function insertEntry(userId: string, title = "Grateful today", body = "Slow morning.") {
  return db.query<{ id: string }>(
    `insert into public.journal_entries (user_id, title, body)
     values ($1, $2, $3) returning id`,
    [userId, title, body],
  );
}

type Row = {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

describe.sequential("Supabase-compatible journal schema + actual PostgreSQL RLS", () => {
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

  it("own CRUD works; multiple entries per user allowed", async () => {
    expect(
      await db.query("select to_regclass('public.journal_entries') as name"),
    ).toMatchObject({ rows: [{ name: "journal_entries" }] });

    await asUser(userA);
    const first = await insertEntry(userA);
    await insertEntry(userA, "Second entry", "Another page.");

    const found = await db.query<Row>(
      "select id, user_id, title, created_at::text as created_at, updated_at::text as updated_at from public.journal_entries where user_id = $1 order by created_at",
      [userA],
    );
    expect(found.rows).toHaveLength(2);

    await db.query(
      "update public.journal_entries set title = 'Renamed' where id = $1",
      [first.rows[0].id],
    );
    const renamed = await db.query<Row>(
      "select title from public.journal_entries where id = $1",
      [first.rows[0].id],
    );
    expect(renamed.rows[0].title).toBe("Renamed");

    await db.query("delete from public.journal_entries where id = $1", [
      first.rows[0].id,
    ]);
    const remaining = await db.query(
      "select id from public.journal_entries where user_id = $1",
      [userA],
    );
    expect(remaining.rows).toHaveLength(1);
  });

  it("user B cannot read, insert-for, update, or delete user A's entries", async () => {
    await asUser(userA);
    const inserted = await insertEntry(userA);
    const entryId = inserted.rows[0].id;

    await asUser(userB);
    const seenByB = await db.query(
      "select id from public.journal_entries where user_id = $1",
      [userA],
    );
    expect(seenByB.rows).toHaveLength(0);

    await expect(insertEntry(userA, "Forged", "Nope.")).rejects.toThrow();

    const updatedByB = await db.query<Row>(
      "update public.journal_entries set title = 'Hijacked' where id = $1 returning id",
      [entryId],
    );
    expect(updatedByB.rows).toHaveLength(0);

    const deletedByB = await db.query<Row>(
      "delete from public.journal_entries where id = $1 returning id",
      [entryId],
    );
    expect(deletedByB.rows).toHaveLength(0);

    await insertEntry(userB, "Mine", "My own page.");
    const visibleToB = await db.query(
      "select id from public.journal_entries where user_id = $1",
      [userA],
    );
    expect(visibleToB.rows).toHaveLength(0);
  });

  it("anonymous role has no access", async () => {
    await asUser(userA);
    await insertEntry(userA);

    await asUser(null, "anon");
    await expect(
      db.query("select id from public.journal_entries where user_id = $1", [userA]),
    ).rejects.toThrow();
    await expect(insertEntry(userB, "Nope", "Denied.")).rejects.toThrow();
  });

  it("enforces body non-empty/length and title length in PostgreSQL", async () => {
    await asUser(userA);
    await expect(insertEntry(userA, "x", "   ")).rejects.toThrow();
    await expect(insertEntry(userA, "x", "")).rejects.toThrow();
    await expect(insertEntry(userA, "x".repeat(121), "ok")).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.journal_entries (user_id, title, body) values ($1, 'x', repeat('y', 5001))",
        [userA],
      ),
    ).rejects.toThrow();
  });

  it("server controls timestamps; created_at immutable on update", async () => {
    await asUser(userA);
    const inserted = await db.query<Row>(
      `insert into public.journal_entries (user_id, title, body, created_at, updated_at)
       values ($1, 'T', 'B',
         timestamptz '2000-01-01 00:00:00+00', timestamptz '2000-01-01 00:00:00+00')
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(inserted.rows[0].created_at.startsWith("2000-")).toBe(false);
    expect(inserted.rows[0].updated_at.startsWith("2000-")).toBe(false);

    const updated = await db.query<Row>(
      `update public.journal_entries
       set created_at = timestamptz '2000-01-01 00:00:00+00', title = 'T2'
       where user_id = $1
       returning created_at::text as created_at, updated_at::text as updated_at`,
      [userA],
    );
    expect(updated.rows[0].created_at).toBe(inserted.rows[0].created_at);
    expect(updated.rows[0].updated_at.startsWith("2000-")).toBe(false);
  });

  it("M5 fields: mood/tags/favourite/collection round-trip and validate in PostgreSQL", async () => {
    await asUser(userA);
    const inserted = await db.query<{
      mood: string | null;
      tags: string[];
      favourite: boolean;
      collection: string;
    }>(
      `insert into public.journal_entries (user_id, title, body, mood, tags, favourite, collection)
       values ($1, 'T', 'B', 'calm', array['slow','chai'], true, 'Gratitude')
       returning mood, tags, favourite, collection`,
      [userA],
    );
    expect(inserted.rows[0]).toEqual({
      mood: "calm",
      tags: ["slow", "chai"],
      favourite: true,
      collection: "Gratitude",
    });

    // Defaults for rows inserted without the new fields.
    const defaulted = await insertEntry(userA, "Plain", "No fields.");
    const plain = await db.query<{
      mood: string | null;
      tags: string[];
      favourite: boolean;
      collection: string;
    }>(
      "select mood, tags, favourite, collection from public.journal_entries where id = $1",
      [defaulted.rows[0].id],
    );
    expect(plain.rows[0]).toEqual({
      mood: null,
      tags: [],
      favourite: false,
      collection: "Personal",
    });

    await expect(
      db.query(
        "insert into public.journal_entries (user_id, title, body, mood) values ($1, 'T', 'B', 'angry')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.journal_entries (user_id, title, body, collection) values ($1, 'T', 'B', 'Nope')",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.journal_entries (user_id, title, body, tags) values ($1, 'T', 'B', array['a','b','c','d','e','f'])",
        [userA],
      ),
    ).rejects.toThrow();
  });
});
