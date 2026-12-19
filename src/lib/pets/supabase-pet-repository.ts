import type { SupabaseClient } from "@supabase/supabase-js";
import type { PetRepository, SavedPet } from "./pet-service";

type PetRow = {
  user_id: string;
  name: string;
  pets_given: number;
  treats_given: number;
  last_interact_date: string | null;
  selected_outfit?: string | null;
  selected_background?: string | null;
  selected_decoration?: string | null;
  selected_room_object?: string | null;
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
  "user_id,name,pets_given,treats_given,last_interact_date,selected_outfit,selected_background,selected_decoration,selected_room_object,created_at,updated_at";

function rowToSaved(row: PetRow): SavedPet {
  return {
    userId: row.user_id,
    name: row.name,
    petsGiven: row.pets_given,
    treatsGiven: row.treats_given,
    lastInteractDate: row.last_interact_date,
    outfitId: row.selected_outfit ?? "none",
    backgroundId: row.selected_background ?? "meadow",
    decorationId: row.selected_decoration ?? "none",
    roomObjectId: row.selected_room_object ?? "none",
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
          selected_outfit: record.outfitId,
          selected_background: record.backgroundId,
          selected_decoration: record.decorationId,
          selected_room_object: record.roomObjectId,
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

    async updateCustomizationOwn(userId, customization) {
      const result = await table()
        .update({
          selected_outfit: customization.outfitId,
          selected_background: customization.backgroundId,
          selected_decoration: customization.decorationId,
          selected_room_object: customization.roomObjectId,
        })
        .eq("user_id", userId)
        .select()
        .maybeSingle();
      return unwrap(result);
    },

    async listOwnedItemIdsOwn(userId) {
      const ownedTable = db.from("user_accessories") as unknown as {
        select(columns: string): {
          eq(column: string, value: string): PromiseLike<DbResult<Array<{ accessory_id: string }>>>;
        };
      };
      const { data, error } = await ownedTable
        .select("accessory_id")
        .eq("user_id", userId);
      if (error) throwGenericError();
      return (data ?? []).map((row) => row.accessory_id);
    },
  };
}
