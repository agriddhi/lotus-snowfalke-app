import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  SavedSleepEntry,
  WellnessRepository,
} from "./wellness-service";

type WellnessRow = {
  id: string;
  user_id: string;
  log_date: string;
  sleep_hours: number | string | null;
  quality: number | null;
  note: string;
  created_at: string;
  updated_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

interface WellnessTableLike {
  upsert(
    values: Record<string, unknown>,
    options: { onConflict: string },
  ): { select(): { single(): Promise<DbResult<WellnessRow>> } };
  select(columns: string): {
    eq(column: string, value: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): { limit(count: number): Promise<DbResult<WellnessRow[]>> };
    };
  };
  delete(): {
    eq(column: string, value: string): {
      eq(column: string, value: string): {
        select(): { maybeSingle(): Promise<DbResult<WellnessRow>> };
      };
    };
  };
}

interface SupabaseLikeClient {
  from(table: string): WellnessTableLike;
}

const COLUMNS = "id,user_id,log_date,sleep_hours,quality,note,created_at,updated_at";

function rowToSaved(row: WellnessRow): SavedSleepEntry {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.log_date,
    sleepHours:
      row.sleep_hours === null ? null : Number(row.sleep_hours),
    quality: row.quality,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwGenericError(): never {
  throw new Error("Wellness database operation failed.");
}

/** Supabase/PostgREST wellness repository (session client; RLS applies). */
export function createSupabaseWellnessRepository(
  client: SupabaseClient,
): WellnessRepository {
  const db = client as unknown as SupabaseLikeClient;
  const table = () => db.from("wellness_logs");

  return {
    async upsertOwn(record) {
      const { data, error } = await table()
        .upsert(
          {
            user_id: record.userId,
            log_date: record.date,
            sleep_hours: record.sleepHours,
            quality: record.quality,
            note: record.note,
          },
          { onConflict: "user_id,log_date" },
        )
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return rowToSaved(data);
    },

    async listOwn(userId, limit) {
      const { data, error } = await table()
        .select(COLUMNS)
        .eq("user_id", userId)
        .order("log_date", { ascending: false })
        .limit(limit);
      if (error) throwGenericError();
      return (data ?? []).map(rowToSaved);
    },

    async deleteOwn(userId, id) {
      const { data, error } = await table()
        .delete()
        .eq("user_id", userId)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      return data ? rowToSaved(data) : null;
    },
  };
}
