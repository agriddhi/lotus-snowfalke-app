import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  JournalRepository,
  SavedJournalEntry,
} from "./journal-service";

type JournalRow = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

type SingleBuilder<T> = { single(): Promise<DbResult<T>> };
type MaybeSingleBuilder<T> = { maybeSingle(): Promise<DbResult<T>> };

interface QueryBuilder {
  eq(column: string, value: string): QueryBuilder;
  maybeSingle(): Promise<DbResult<JournalRow>>;
  order(
    column: string,
    options: { ascending: boolean },
  ): { limit(count: number): Promise<DbResult<JournalRow[]>> };
}

interface UpdateBuilder {
  eq(column: string, value: string): UpdateBuilder;
  select(): MaybeSingleBuilder<JournalRow>;
}

interface JournalTableLike {
  insert(values: Record<string, unknown>): { select(): SingleBuilder<JournalRow> };
  select(columns: string): QueryBuilder;
  update(values: Record<string, unknown>): UpdateBuilder;
  delete(): UpdateBuilder;
}

interface SupabaseLikeClient {
  from(table: string): JournalTableLike;
}

const COLUMNS = "id,user_id,title,body,created_at,updated_at";

function rowToSaved(row: JournalRow): SavedJournalEntry {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwGenericError(): never {
  // Never surface raw provider/DB messages — journal text is sensitive.
  throw new Error("Journal database operation failed.");
}

/**
 * Supabase/PostgREST implementation of JournalRepository. Queries run
 * with the caller's session client so RLS applies; service-layer
 * ownership checks + DB policies remain authoritative. Timestamps are
 * database-assigned (trigger) — clients cannot set them.
 */
export function createSupabaseJournalRepository(
  client: SupabaseClient,
): JournalRepository {
  const db = client as unknown as SupabaseLikeClient;
  const table = () => db.from("journal_entries");

  return {
    async createOwn(record) {
      const { data, error } = await table()
        .insert({
          user_id: record.userId,
          title: record.title,
          body: record.body,
        })
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return rowToSaved(data);
    },

    async getOwnById(userId, id) {
      const { data, error } = await table()
        .select(COLUMNS)
        .eq("user_id", userId)
        .eq("id", id)
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      return data ? rowToSaved(data) : null;
    },

    async listOwn(userId, limit) {
      const { data, error } = await table()
        .select(COLUMNS)
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(limit);
      if (error) throwGenericError();
      return (data ?? []).map(rowToSaved);
    },

    async updateOwn(userId, id, changes) {
      const { data, error } = await table()
        .update({ title: changes.title, body: changes.body })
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
