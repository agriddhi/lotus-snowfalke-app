import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  HabitRepository,
  SavedHabit,
} from "./habit-service";

type HabitRow = {
  id: string;
  user_id: string;
  name: string;
  category: string | null;
  frequency: string | null;
  scheduled_days: number[] | null;
  reminder_time: string | null;
  created_at: string;
  updated_at: string;
};

type CompletionRow = {
  habit_id: string;
  completion_date: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

type SingleBuilder<T> = { single(): Promise<DbResult<T>> };
type MaybeSingleBuilder<T> = { maybeSingle(): Promise<DbResult<T>> };

interface HabitQueryBuilder {
  eq(column: string, value: string): HabitQueryBuilder;
  maybeSingle(): Promise<DbResult<HabitRow>>;
  order(
    column: string,
    options: { ascending: boolean },
  ): { limit(count: number): Promise<DbResult<HabitRow[]>> };
}

interface HabitWriteBuilder {
  eq(column: string, value: string): HabitWriteBuilder;
  select(): MaybeSingleBuilder<HabitRow>;
}

interface HabitsTableLike {
  insert(values: Record<string, unknown>): { select(): SingleBuilder<HabitRow> };
  select(columns: string): HabitQueryBuilder;
  update(values: Record<string, unknown>): HabitWriteBuilder;
  delete(): HabitWriteBuilder;
}

interface CompletionQuery extends PromiseLike<DbResult<CompletionRow[]>> {
  order(column: string, options: { ascending: boolean }): PromiseLike<DbResult<CompletionRow[]>>;
}

interface CompletionsTableLike {
  select(columns: string): {
    in(column: string, values: string[]): CompletionQuery;
  };
  insert(values: Record<string, unknown>): { select(): MaybeSingleBuilder<CompletionRow> };
  upsert(
    values: Record<string, unknown>,
    options: { onConflict: string; ignoreDuplicates: boolean },
  ): { select(): MaybeSingleBuilder<CompletionRow> };
  delete(): {
    eq(column: string, value: string): {
      eq(column: string, value: string): PromiseLike<DbResult<null>>;
    };
  };
}

interface SupabaseLikeClient {
  from(table: string): unknown;
}

const HABIT_COLUMNS =
  "id,user_id,name,category,frequency,scheduled_days,reminder_time,created_at,updated_at";

function throwGenericError(): never {
  // Never surface raw provider/DB messages to callers or users.
  throw new Error("Habit database operation failed.");
}

/**
 * Supabase/PostgREST implementation of HabitRepository. Queries run
 * with the caller's session client so RLS applies (completions via
 * parent-habit ownership policies); service-layer ownership checks
 * remain authoritative. Completions are composed from separate rows.
 */
export function createSupabaseHabitRepository(
  client: SupabaseClient,
): HabitRepository {
  const db = client as unknown as SupabaseLikeClient;
  const habits = () => db.from("habits") as HabitsTableLike;
  const completions = () => db.from("habit_completions") as CompletionsTableLike;

  async function fetchCompletionsByHabit(
    habitIds: string[],
  ): Promise<Map<string, string[]>> {
    const grouped = new Map<string, string[]>();
    if (habitIds.length === 0) return grouped;
    const { data, error } = await completions()
      .select("habit_id,completion_date")
      .in("habit_id", habitIds)
      .order("completion_date", { ascending: true });
    if (error) throwGenericError();
    for (const row of data ?? []) {
      const list = grouped.get(row.habit_id) ?? [];
      list.push(row.completion_date);
      grouped.set(row.habit_id, list);
    }
    return grouped;
  }

  function compose(row: HabitRow, completionsByHabit: Map<string, string[]>): SavedHabit {
    return {
      id: row.id,
      userId: row.user_id,
      name: row.name,
      category: (row.category as SavedHabit["category"]) ?? "personal-care",
      frequency: (row.frequency as SavedHabit["frequency"]) ?? "daily",
      scheduledDays: row.scheduled_days ?? [],
      reminderTime: row.reminder_time ?? null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      completions: [...new Set(completionsByHabit.get(row.id) ?? [])].sort(),
    };
  }

  async function fetchComposed(userId: string, id: string): Promise<SavedHabit | null> {
    const { data, error } = await habits()
      .select(HABIT_COLUMNS)
      .eq("user_id", userId)
      .eq("id", id)
      .maybeSingle();
    if (error) {
      if (error.code === "PGRST116") return null;
      throwGenericError();
    }
    if (!data) return null;
    const grouped = await fetchCompletionsByHabit([data.id]);
    return compose(data, grouped);
  }

  return {
    async createOwn(record) {
      const { data, error } = await habits()
        .insert({
          user_id: record.userId,
          name: record.name,
          category: record.category,
          frequency: record.frequency,
          scheduled_days: record.scheduledDays,
          reminder_time: record.reminderTime,
        })
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return compose(data, new Map());
    },

    async getOwnById(userId, id) {
      return fetchComposed(userId, id);
    },

    async listOwn(userId, limit) {
      const { data, error } = await habits()
        .select(HABIT_COLUMNS)
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(limit);
      if (error) throwGenericError();
      const rows = data ?? [];
      const grouped = await fetchCompletionsByHabit(rows.map((row) => row.id));
      return rows.map((row) => compose(row, grouped));
    },

    async renameOwn(userId, id, name) {
      const { data, error } = await habits()
        .update({ name })
        .eq("user_id", userId)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      if (!data) return null;
      const grouped = await fetchCompletionsByHabit([data.id]);
      return compose(data, grouped);
    },

    async updateOwn(userId, id, changes) {
      const { data, error } = await habits()
        .update({
          name: changes.name,
          category: changes.category,
          frequency: changes.frequency,
          scheduled_days: changes.scheduledDays,
          reminder_time: changes.reminderTime,
        })
        .eq("user_id", userId)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      if (!data) return null;
      const grouped = await fetchCompletionsByHabit([data.id]);
      return compose(data, grouped);
    },

    async setCompletionOwn(userId, habitId, date, completed) {
      const existing = await fetchComposed(userId, habitId);
      if (!existing) return null;

      if (completed) {
        const { error } = await completions()
          .upsert(
            { habit_id: habitId, completion_date: date },
            { onConflict: "habit_id,completion_date", ignoreDuplicates: true },
          )
          .select()
          .maybeSingle();
        if (error) throwGenericError();
      } else {
        const { error } = await completions()
          .delete()
          .eq("habit_id", habitId)
          .eq("completion_date", date);
        if (error) throwGenericError();
      }

      return fetchComposed(userId, habitId);
    },

    async deleteOwn(userId, id) {
      const before = await fetchComposed(userId, id);
      if (!before) return null;
      const { error } = await habits()
        .delete()
        .eq("user_id", userId)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      return before;
    },
  };
}
