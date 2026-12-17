import type { SupabaseClient } from "@supabase/supabase-js";
import type { PetRepository, SavedPet } from "./pet-service";

type PetRow = {
  user_id: string;
  name: string;
  pets_given: number;
  treats_given: number;
  last_interact_date: string | null;
  created_at: string;
  updated_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

type SingleBuilder<T> = { single(): Promise<DbResult<T>> };
type MaybeSingleBuilder<T> = { maybeSingle(): Promise<DbResult<T>> };

interface PetsTableLike {
  insert(values: Record<string, unknown>): { select(): SingleBuilder<PetRow> };
  select(columns: string): {
    eq(column: string, value: string): MaybeSingleBuilder<PetRow>;
  };
  update(values: Record<string, unknown>): {
    eq(column: string, value: string): { select(): MaybeSingleBuilder<PetRow> };
  };
  delete(): {
    eq(column: string, value: string): { select(): MaybeSingleBuilder<PetRow> };
  };
}

interface SupabaseLikeClient {
  from(table: string): PetsTableLike;
  rpc(
    fn: string,
    args: Record<string, unknown>,
  ): { single(): Promise<DbResult<PetRow>> };
}

const COLUMNS =
  "user_id,name,pets_given,treats_given,last_interact_date,created_at,updated_at";

function rowToSaved(row: PetRow): SavedPet {
  return {
    userId: row.user_id,
    name: row.name,
    petsGiven: row.pets_given,
    treatsGiven: row.treats_given,
    lastInteractDate: row.last_interact_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwGenericError(): never {
  // Never surface raw provider/DB messages to callers or users.
  throw new Error("Pet database operation failed.");
}

/**
 * Supabase/PostgREST implementation of PetRepository. Reads/writes run
 * with the caller's session client so RLS applies; counter increments
 * go through DB RPC functions pinned to auth.uid() (atomic in SQL).
 * Service-layer ownership checks remain authoritative.
 */
export function createSupabasePetRepository(
  client: SupabaseClient,
): PetRepository {
  const db = client as unknown as SupabaseLikeClient;
  const table = () => db.from("pets");

  function unwrap(result: DbResult<PetRow>): SavedPet | null {
    if (result.error) {
      if (result.error.code === "PGRST116") return null;
      throwGenericError();
    }
    return result.data ? rowToSaved(result.data) : null;
  }

  return {
    async createOwn(record) {
      const { data, error } = await table()
        .insert({
          user_id: record.userId,
          name: record.name,
          pets_given: record.petsGiven,
          treats_given: record.treatsGiven,
          last_interact_date: record.lastInteractDate,
        })
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return rowToSaved(data);
    },

    async getOwn(userId) {
      const result = await table()
        .select(COLUMNS)
        .eq("user_id", userId)
        .maybeSingle();
      return unwrap(result);
    },

    async renameOwn(userId, name) {
      const result = await table()
        .update({ name })
        .eq("user_id", userId)
        .select()
        .maybeSingle();
      return unwrap(result);
    },

    async recordInteractionOwn(userId, date) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const result = await db
        .rpc("record_pet_interaction", { p_date: date })
        .single();
      return unwrap(result);
    },

    async recordTreatOwn(userId) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const result = await db.rpc("record_pet_treat", {}).single();
      return unwrap(result);
    },

    async deleteOwn(userId) {
      const result = await table()
        .delete()
        .eq("user_id", userId)
        .select()
        .maybeSingle();
      return unwrap(result);
    },
  };
}
