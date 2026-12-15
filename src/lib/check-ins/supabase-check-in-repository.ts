import type { SupabaseClient } from "@supabase/supabase-js";
import type { MoodId } from "@/lib/check-in";
import {
  CheckInConflictError,
  type CheckInRepository,
  type CheckInUpsertRecord,
  type SavedCheckIn,
} from "./check-in-service";

type CheckInRow = {
  id: string;
  user_id: string;
  checkin_date: string;
  mood: string;
  energy: number;
  kind_step: string;
  note: string;
  created_at: string;
  updated_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

type SingleBuilder<T> = { single(): Promise<DbResult<T>> };
type MaybeSingleBuilder<T> = { maybeSingle(): Promise<DbResult<T>> };

interface EqBuilder<T> {
  eq(column: string, value: string): EqBuilder<T>;
  single(): Promise<DbResult<T>>;
  maybeSingle(): Promise<DbResult<T>>;
  order(
    column: string,
    options: { ascending: boolean },
  ): { limit(count: number): Promise<DbResult<T[]>> };
}

interface CheckInsTableLike {
  upsert(
    values: Record<string, unknown>,
    options: { onConflict: string },
  ): { select(): SingleBuilder<CheckInRow> };
  select(columns: string): EqBuilder<CheckInRow>;
  delete(): {
    eq(
      column: string,
      value: string,
    ): {
      eq(column: string, value: string): { select(): MaybeSingleBuilder<CheckInRow> };
    };
  };
}

interface SupabaseLikeClient {
  from(table: string): CheckInsTableLike;
}

const COLUMNS = "id,user_id,checkin_date,mood,energy,kind_step,note,created_at,updated_at";

function rowToSaved(row: CheckInRow): SavedCheckIn {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.checkin_date,
    mood: row.mood as MoodId,
    energy: row.energy,
    kindStep: row.kind_step,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function recordToRow(record: CheckInUpsertRecord): Record<string, unknown> {
  return {
    user_id: record.userId,
    checkin_date: record.date,
    mood: record.mood,
    energy: record.energy,
    kind_step: record.kindStep,
    note: record.note,
  };
}

function throwMappedError(error: { code?: string } | null): never {
  if (error?.code === "23505") {
    throw new CheckInConflictError();
  }
  // Never surface raw provider/DB messages (they can carry sensitive detail).
  throw new Error("Check-in database operation failed.");
}

/**
 * Supabase/PostgREST implementation of CheckInRepository. Queries run
 * with the caller's session client so RLS applies; the service layer's
 * ownership checks + DB policies remain authoritative. Upsert relies on
 * the unique (user_id, checkin_date) constraint atomically — one row per
 * user per day, last save wins for that day's fields.
 */
export function createSupabaseCheckInRepository(
  client: SupabaseClient,
): CheckInRepository {
  const db = client as unknown as SupabaseLikeClient;
  const table = () => db.from("check_ins");

  return {
    async upsertOwn(record) {
      const { data, error } = await table()
        .upsert(recordToRow(record), { onConflict: "user_id,checkin_date" })
        .select()
        .single();
      if (error) throwMappedError(error);
      if (!data) throw new Error("Check-in database operation failed.");
      return rowToSaved(data);
    },

    async getOwnByDate(userId, date) {
      const { data, error } = await table()
        .select(COLUMNS)
        .eq("user_id", userId)
        .eq("checkin_date", date)
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwMappedError(error);
      }
      return data ? rowToSaved(data) : null;
    },

    async listOwn(userId, limit) {
      const { data, error } = await table()
        .select(COLUMNS)
        .eq("user_id", userId)
        .order("checkin_date", { ascending: false })
        .limit(limit);
      if (error) throwMappedError(error);
      return (data ?? []).map(rowToSaved);
    },

    async deleteOwnByDate(userId, date) {
      const { data, error } = await table()
        .delete()
        .eq("user_id", userId)
        .eq("checkin_date", date)
        .select()
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwMappedError(error);
      }
      return data ? rowToSaved(data) : null;
    },
  };
}
