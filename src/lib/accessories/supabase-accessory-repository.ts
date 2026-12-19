import type { SupabaseClient } from "@supabase/supabase-js";
import {
  AccessoryValidationError,
  InsufficientPointsError,
  type AccessoryPurchaseOutcome,
  type AccessoryRepository,
  type OwnedAccessoryRow,
} from "./accessory-service";
import { itemKindById, type AccessoryDefinition } from "./accessories";

type DefinitionRow = {
  id: string;
  name: string;
  icon: string;
  price: number;
};

type OwnedRow = {
  accessory_id: string;
  purchased_at: string;
};

type SpendRow = {
  spent: boolean;
  already_owned: boolean;
  entry_id: string | null;
  delta: number;
  reason: string;
  reference_date: string;
  created_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

interface CatalogueTableLike {
  select(columns: string): {
    order(
      column: string,
      options: { ascending: boolean },
    ): PromiseLike<DbResult<DefinitionRow[]>>;
  };
}

interface OwnedTableLike {
  select(columns: string): {
    eq(column: string, value: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): PromiseLike<DbResult<OwnedRow[]>>;
    };
  };
}

interface SupabaseLikeClient {
  from(table: string): CatalogueTableLike | OwnedTableLike;
  rpc(
    fn: string,
    args: Record<string, unknown>,
  ): { single(): Promise<DbResult<unknown>> };
}

function throwGenericError(): never {
  // Never surface raw provider/DB messages to callers or users.
  throw new Error("Accessory database operation failed.");
}

/**
 * Supabase/PostgREST implementation of AccessoryRepository.
 * Spending goes through the spend_accessory RPC (atomic balance
 * check + ledger debit + ownership insert in SQL). Catalogue and
 * owned-list reads run with the caller's session so RLS applies.
 */
export function createSupabaseAccessoryRepository(
  client: SupabaseClient,
): AccessoryRepository {
  const db = client as unknown as SupabaseLikeClient;

  return {
    async listCatalogue() {
      const table = db.from("accessory_definitions") as CatalogueTableLike;
      const { data, error } = await table
        .select("id,name,icon,price")
        .order("price", { ascending: true });
      if (error) throwGenericError();
      return (data ?? []).map(
        (row): AccessoryDefinition => ({
          id: row.id,
          name: row.name,
          icon: row.icon,
          price: row.price,
          kind: itemKindById(row.id),
        }),
      );
    },

    async listOwnedOwn(userId) {
      const table = db.from("user_accessories") as OwnedTableLike;
      const { data, error } = await table
        .select("accessory_id,purchased_at")
        .eq("user_id", userId)
        .order("purchased_at", { ascending: true });
      if (error) throwGenericError();
      return (data ?? []).map(
        (row): OwnedAccessoryRow => ({
          accessoryId: row.accessory_id,
          purchasedAt: row.purchased_at,
        }),
      );
    },

    async purchaseOwn(userId, accessoryId, idempotencyKey) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const { data, error } = await db
        .rpc("spend_accessory", {
          p_accessory_id: accessoryId,
          p_idempotency_key: idempotencyKey,
        })
        .single();
      if (error) {
        const message = error.message ?? "";
        if (message.includes("insufficient points")) {
          throw new InsufficientPointsError();
        }
        if (message.includes("unknown accessory")) {
          throw new AccessoryValidationError("accessory", "Unknown accessory.");
        }
        throwGenericError();
      }
      const row = data as SpendRow | null;
      if (!row) throwGenericError();
      const outcome: AccessoryPurchaseOutcome = {
        spent: row.spent,
        alreadyOwned: row.already_owned,
        entryId: row.entry_id,
        delta: row.delta,
        reason: row.reason,
        referenceDate: row.reference_date,
        createdAt: row.created_at,
      };
      return outcome;
    },

    async getBalanceOwn(userId) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const { data, error } = await db.rpc("get_points_balance", {}).single();
      if (error) throwGenericError();
      const balance = typeof data === "number" ? data : Number(data ?? 0);
      return Number.isFinite(balance) ? balance : 0;
    },
  };
}
