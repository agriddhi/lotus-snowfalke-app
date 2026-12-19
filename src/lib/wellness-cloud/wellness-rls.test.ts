import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const migration = readFileSync(
  join(process.cwd(), "supabase/migrations/20261216000008_phase3_wellness.sql"),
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

describe.sequential("wellness_logs: PostgreSQL RLS", () => {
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

  it("own upsert/select/delete works; unique per user/day", async () => {
    await asUser(userA);
    await db.query(
      "insert into public.wellness_logs (user_id, log_date, sleep_hours, quality, note) values ($1,'2026-12-16',7.5,4,'Good')",
      [userA],
    );
    await expect(
      db.query(
        "insert into public.wellness_logs (user_id, log_date, sleep_hours) values ($1,'2026-12-16',8)",
        [userA],
      ),
    ).rejects.toThrow(/duplicate|unique/i);

    const upserted = await db.query<{ sleep_hours: string }>(
      `insert into public.wellness_logs (user_id, log_date, sleep_hours)
       values ($1,'2026-12-16',8)
       on conflict (user_id, log_date) do update set sleep_hours = excluded.sleep_hours
       returning sleep_hours::text as sleep_hours`,
      [userA],
    );
    expect(upserted.rows[0].sleep_hours).toBe("8.0");

    await db.query("delete from public.wellness_logs where user_id = $1", [userA]);
    const after = await db.query("select id from public.wellness_logs where user_id = $1", [
      userA,
    ]);
    expect(after.rows).toHaveLength(0);
  });

  it("user B and anon cannot access A's rows; checks reject invalid values", async () => {
    await asUser(userA);
    await db.query(
      "insert into public.wellness_logs (user_id, log_date, sleep_hours) values ($1,'2026-12-16',7)",
      [userA],
    );

    await asUser(userB);
    expect(
      (await db.query("select id from public.wellness_logs where user_id = $1", [userA])).rows,
    ).toHaveLength(0);
    await expect(
      db.query(
        "insert into public.wellness_logs (user_id, log_date, sleep_hours) values ($1,'2026-12-16',7)",
        [userA],
      ),
    ).rejects.toThrow();
    const updated = await db.query(
      "update public.wellness_logs set sleep_hours = 1 where user_id = $1 returning id",
      [userA],
    );
    expect(updated.rows).toHaveLength(0);

    await asUser(null, "anon");
    await expect(db.query("select id from public.wellness_logs")).rejects.toThrow();

    await asUser(userA);
    await expect(
      db.query(
        "insert into public.wellness_logs (user_id, log_date, sleep_hours) values ($1,'2026-12-15',25)",
        [userA],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.wellness_logs (user_id, log_date, quality) values ($1,'2026-12-15',6)",
        [userA],
      ),
    ).rejects.toThrow();
  });
});
