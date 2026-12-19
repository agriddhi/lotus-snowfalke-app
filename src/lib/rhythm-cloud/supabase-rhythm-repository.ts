import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  RhythmRepository,
  SavedPeriodEntry,
  SavedRhythmEntry,
} from "./rhythm-service";

type RhythmRow = {
  id: string;
  user_id: string;
  entry_date: string;
  energy: number | null;
  mood: number | null;
  focus: number | null;
  social: number | null;
  sleep_hours: number | string | null;
  note: string;
  created_at: string;
  updated_at: string;
};

type PeriodRow = {
  id: string;
  user_id: string;
  start_date: string;
  note: string;
  created_at: string;
  updated_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

interface RhythmTableLike {
  upsert(
    values: Record<string, unknown>,
    options: { onConflict: string },
  ): { select(): { single(): Promise<DbResult<RhythmRow>> } };
  select(columns: string): {
    eq(column: string, value: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): { limit(count: number): Promise<DbResult<RhythmRow[]>> };
    };
  };
  delete(): {
    eq(column: string, value: string): {
      eq(column: string, value: string): {
        select(): { maybeSingle(): Promise<DbResult<RhythmRow>> };
      };
    };
  };
}

interface PeriodTableLike {
  insert(values: Record<string, unknown>): {
    select(): { single(): Promise<DbResult<PeriodRow>> };
  };
  select(columns: string): {
    eq(column: string, value: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): { limit(count: number): Promise<DbResult<PeriodRow[]>> };
    };
  };
  delete(): {
    eq(column: string, value: string): {
      eq(column: string, value: string): {
        select(): { maybeSingle(): Promise<DbResult<PeriodRow>> };
      };
    };
  };
}

interface SupabaseLikeClient {
  from(table: string): unknown;
}

const RHYTHM_COLUMNS =
  "id,user_id,entry_date,energy,mood,focus,social,sleep_hours,note,created_at,updated_at";
const PERIOD_COLUMNS = "id,user_id,start_date,note,created_at,updated_at";

function rowToRhythm(row: RhythmRow): SavedRhythmEntry {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.entry_date,
    energy: row.energy,
    mood: row.mood,
    focus: row.focus,
    social: row.social,
    sleepHours: row.sleep_hours === null ? null : Number(row.sleep_hours),
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToPeriod(row: PeriodRow): SavedPeriodEntry {
  return {
    id: row.id,
    userId: row.user_id,
    startDate: row.start_date,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwGenericError(): never {
  throw new Error("Rhythm database operation failed.");
}

/** Supabase/PostgREST rhythm + period repository (session client; RLS applies). */
export function createSupabaseRhythmRepository(
  client: SupabaseClient,
): RhythmRepository {
  const db = client as unknown as SupabaseLikeClient;
  const rhythm = () => db.from("rhythm_entries") as RhythmTableLike;
  const period = () => db.from("period_entries") as PeriodTableLike;

  return {
    async upsertOwn(record) {
      const { data, error } = await rhythm()
        .upsert(
          {
            user_id: record.userId,
            entry_date: record.date,
            energy: record.energy,
            mood: record.mood,
            focus: record.focus,
            social: record.social,
            sleep_hours: record.sleepHours,
            note: record.note,
          },
          { onConflict: "user_id,entry_date" },
        )
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return rowToRhythm(data);
    },

    async listOwn(userId, limit) {
      const { data, error } = await rhythm()
        .select(RHYTHM_COLUMNS)
        .eq("user_id", userId)
        .order("entry_date", { ascending: false })
        .limit(limit);
      if (error) throwGenericError();
      return (data ?? []).map(rowToRhythm);
    },

    async deleteOwn(userId, id) {
      const { data, error } = await rhythm()
        .delete()
        .eq("user_id", userId)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      return data ? rowToRhythm(data) : null;
    },

    async createPeriodOwn(record) {
      const { data, error } = await period()
        .insert({
          user_id: record.userId,
          start_date: record.startDate,
          note: record.note,
        })
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return rowToPeriod(data);
    },

    async listPeriodOwn(userId, limit) {
      const { data, error } = await period()
        .select(PERIOD_COLUMNS)
        .eq("user_id", userId)
        .order("start_date", { ascending: false })
        .limit(limit);
      if (error) throwGenericError();
      return (data ?? []).map(rowToPeriod);
    },

    async deletePeriodOwn(userId, id) {
      const { data, error } = await period()
        .delete()
        .eq("user_id", userId)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      return data ? rowToPeriod(data) : null;
    },
  };
}
