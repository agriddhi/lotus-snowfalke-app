import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "./profile";
import {
  ProfileConflictError,
  ProfileNotFoundError,
  type ProfileRepository,
  type ProfileRepositoryInsert,
  type ProfileRepositoryUpdate,
} from "./profile-service";

type ProfileRow = {
  id: string;
  username: string;
  profile_visibility: string;
  journal_private: boolean;
  check_ins_private: boolean;
  health_data_opt_in: boolean;
  sensitive_modules_enabled: boolean;
  reminders_enabled: boolean;
  created_at: string;
  updated_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

type SingleBuilder<T> = { single(): Promise<DbResult<T>> };

interface ProfilesTableLike {
  insert(values: Record<string, unknown>): { select(): SingleBuilder<ProfileRow> };
  select(columns: string): {
    eq(column: string, value: string): SingleBuilder<ProfileRow>;
  };
  update(values: Record<string, unknown>): {
    eq(
      column: string,
      value: string,
    ): { select(): SingleBuilder<ProfileRow> };
  };
  delete(): {
    eq(
      column: string,
      value: string,
    ): { select(): SingleBuilder<ProfileRow> };
  };
}

interface SupabaseLikeClient {
  from(table: string): ProfilesTableLike;
}

function rowToProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    username: row.username,
    profileVisibility: row.profile_visibility as Profile["profileVisibility"],
    journalPrivate: row.journal_private,
    checkInsPrivate: row.check_ins_private,
    healthDataOptIn: row.health_data_opt_in,
    sensitiveModulesEnabled: row.sensitive_modules_enabled,
    remindersEnabled: row.reminders_enabled,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function insertToRow(record: ProfileRepositoryInsert): Record<string, unknown> {
  return {
    id: record.id,
    username: record.username,
    profile_visibility: record.profileVisibility,
    journal_private: record.journalPrivate,
    check_ins_private: record.checkInsPrivate,
    health_data_opt_in: record.healthDataOptIn,
    sensitive_modules_enabled: record.sensitiveModulesEnabled,
    reminders_enabled: record.remindersEnabled,
  };
}

function updateToRow(
  changes: ProfileRepositoryUpdate,
): Record<string, unknown> {
  const row: Record<string, unknown> = {};

  if (changes.username !== undefined) row.username = changes.username;
  if (changes.journalPrivate !== undefined)
    row.journal_private = changes.journalPrivate;
  if (changes.checkInsPrivate !== undefined)
    row.check_ins_private = changes.checkInsPrivate;
  if (changes.healthDataOptIn !== undefined)
    row.health_data_opt_in = changes.healthDataOptIn;
  if (changes.sensitiveModulesEnabled !== undefined)
    row.sensitive_modules_enabled = changes.sensitiveModulesEnabled;
  if (changes.remindersEnabled !== undefined)
    row.reminders_enabled = changes.remindersEnabled;

  return row;
}

function throwMappedError(error: { code?: string } | null): never {
  if (error?.code === "23505") {
    throw new ProfileConflictError();
  }
  if (error?.code === "PGRST116") {
    throw new ProfileNotFoundError();
  }
  // Never surface raw provider/DB messages to callers or users.
  throw new Error("Profile database operation failed.");
}

/**
 * Supabase/PostgREST implementation of ProfileRepository. Queries run with
 * the caller's session client so RLS applies; this adapter alone does not
 * authorize — service-layer ownership checks + DB policies remain required.
 * Not live-tested until real project keys + a signed-in session exist.
 */
export function createSupabaseProfileRepository(
  client: SupabaseClient,
): ProfileRepository {
  const db = client as unknown as SupabaseLikeClient;
  const table = () => db.from("profiles");

  return {
    async insert(record) {
      const { data, error } = await table()
        .insert(insertToRow(record))
        .select()
        .single();
      if (error) throwMappedError(error);
      if (!data) throw new Error("Profile database operation failed.");
      return rowToProfile(data);
    },

    async getById(id) {
      const { data, error } = await table().select("*").eq("id", id).single();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwMappedError(error);
      }
      return data ? rowToProfile(data) : null;
    },

    async updateOwn(id, changes) {
      const { data, error } = await table()
        .update(updateToRow(changes))
        .eq("id", id)
        .select()
        .single();
      if (error) throwMappedError(error);
      if (!data) throw new ProfileNotFoundError();
      return rowToProfile(data);
    },

    async deleteOwn(id) {
      const { data, error } = await table()
        .delete()
        .eq("id", id)
        .select()
        .single();
      if (error) throwMappedError(error);
      if (!data) throw new ProfileNotFoundError();
      return rowToProfile(data);
    },
  };
}