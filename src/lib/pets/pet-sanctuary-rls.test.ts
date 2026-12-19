import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migrations = [
  "20261216000003_phase3_pet.sql",
  "20261216000004_phase3_points_badges.sql",
  "20261216000005_phase3_accessories.sql",
  "20261216000011_phase3_pet_sanctuary.sql",
].map((file) =>
  readFileSync(join(process.cwd(), "supabase/migrations", file), "utf8"),
);
const userA = "00000000-0000-4000-8000-000000000001";
const userB = "00000000-0000-4000-8000-000000000002";
let db: PGlite;

async function asUser(userId: string | null, role: "authenticated" | "anon" = "authenticated") {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
  await db.exec(`set role ${role}`);
}

describe.sequential("pet sanctuary (migration 11): PostgreSQL", () => {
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
    for (const sql of migrations) await db.exec(sql);
  }, 180_000);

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

  it("seeds the sanctuary catalogue and defaults new pets to free items", async () => {
    const catalogue = await db.query<{ id: string }>(
      "select id from public.accessory_definitions where id in ('spring-sweater','starry-night','bookshelf','plant') order by id",
    );
    expect(catalogue.rows.map((row) => row.id)).toEqual([
      "bookshelf",
      "plant",
      "spring-sweater",
      "starry-night",
    ]);

    await asUser(userA);
    await db.query("insert into public.pets (user_id, name) values ($1, 'Mochi')", [userA]);
    type PetRow = {
      selected_outfit: string;
      selected_background: string;
      selected_decoration: string;
      selected_room_object: string;
    };
    const pet = await db.query<PetRow>(
      "select selected_outfit, selected_background, selected_decoration, selected_room_object from public.pets where user_id = $1",
      [userA],
    );
    expect(pet.rows[0]).toEqual({
      selected_outfit: "none",
      selected_background: "meadow",
      selected_decoration: "none",
      selected_room_object: "none",
    });
  });

  it("own customization update works; CHECK rejects unknown ids; B cannot touch A's pet", async () => {
    await asUser(userA);
    await db.query("insert into public.pets (user_id, name) values ($1, 'Mochi')", [userA]);
    await db.query(
      "update public.pets set selected_outfit = 'spring-sweater', selected_background = 'cozy-room' where user_id = $1",
      [userA],
    );
    const updated = await db.query<{ selected_outfit: string }>(
      "select selected_outfit from public.pets where user_id = $1",
      [userA],
    );
    expect(updated.rows[0].selected_outfit).toBe("spring-sweater");

    await expect(
      db.query("update public.pets set selected_outfit = 'spacesuit' where user_id = $1", [userA]),
    ).rejects.toThrow();

    await asUser(userB);
    const touched = await db.query(
      "update public.pets set selected_background = 'starry-night' where user_id = $1 returning user_id",
      [userA],
    );
    expect(touched.rows).toHaveLength(0);

    await asUser(null, "anon");
    await expect(db.query("select user_id from public.pets")).rejects.toThrow();
  });

  it("get_points_totals sums only the caller's ledger (earned/spent)", async () => {
    await db.exec("reset role");
    await db.query(
      "insert into public.points_ledger (user_id, delta, reason, reference_date, idempotency_key) values ($1, 10, 'daily_checkin', '2026-12-16', 'checkin:2026-12-16'), ($1, -50, 'accessory_purchase', '2026-12-16', 'accessory:star-clip')",
      [userA],
    );

    await asUser(userA);
    const totalsA = await db.query<{ earned: number; spent: number }>(
      "select earned, spent from public.get_points_totals()",
    );
    expect(totalsA.rows[0]).toEqual({ earned: 10, spent: 50 });

    await asUser(userB);
    const totalsB = await db.query<{ earned: number; spent: number }>(
      "select earned, spent from public.get_points_totals()",
    );
    expect(totalsB.rows[0]).toEqual({ earned: 0, spent: 0 });
  });
});
