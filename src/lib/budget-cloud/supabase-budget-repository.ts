import type { SupabaseClient } from "@supabase/supabase-js";
import type { TransactionKind } from "@/lib/budget";
import type {
  BudgetRepository,
  SavedTransaction,
} from "./budget-service";

type TransactionRow = {
  id: string;
  user_id: string;
  kind: string;
  amount_cents: number;
  category: string;
  note: string;
  txn_date: string;
  created_at: string;
  updated_at: string;
};

type SavingsRow = {
  user_id: string;
  target_cents: number;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

interface TransactionsTableLike {
  insert(values: Record<string, unknown>): {
    select(): { single(): Promise<DbResult<TransactionRow>> };
  };
  select(columns: string): {
    eq(column: string, value: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): { limit(count: number): Promise<DbResult<TransactionRow[]>> };
    };
  };
  update(values: Record<string, unknown>): {
    eq(column: string, value: string): {
      eq(column: string, value: string): {
        select(): { maybeSingle(): Promise<DbResult<TransactionRow>> };
      };
    };
  };
  delete(): {
    eq(column: string, value: string): {
      eq(column: string, value: string): {
        select(): { maybeSingle(): Promise<DbResult<TransactionRow>> };
      };
    };
  };
}

interface SavingsTableLike {
  select(columns: string): {
    eq(column: string, value: string): {
      maybeSingle(): Promise<DbResult<SavingsRow>>;
    };
  };
  upsert(
    values: Record<string, unknown>,
    options: { onConflict: string },
  ): {
    select(): { single(): Promise<DbResult<SavingsRow>> };
  };
}

interface SupabaseLikeClient {
  from(table: string): unknown;
}

const TXN_COLUMNS =
  "id,user_id,kind,amount_cents,category,note,txn_date,created_at,updated_at";

function rowToSaved(row: TransactionRow): SavedTransaction {
  return {
    id: row.id,
    userId: row.user_id,
    kind: row.kind as TransactionKind,
    amountCents: row.amount_cents,
    category: row.category,
    note: row.note,
    date: row.txn_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwGenericError(): never {
  throw new Error("Budget database operation failed.");
}

/** Supabase/PostgREST budget repository (session client; RLS applies). */
export function createSupabaseBudgetRepository(
  client: SupabaseClient,
): BudgetRepository {
  const db = client as unknown as SupabaseLikeClient;
  const transactions = () => db.from("budget_transactions") as TransactionsTableLike;
  const savings = () => db.from("savings_goals") as SavingsTableLike;

  return {
    async createOwn(record) {
      const { data, error } = await transactions()
        .insert({
          user_id: record.userId,
          kind: record.kind,
          amount_cents: record.amountCents,
          category: record.category,
          note: record.note,
          txn_date: record.date,
        })
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return rowToSaved(data);
    },

    async updateOwn(userId, id, changes) {
      const { data, error } = await transactions()
        .update({
          kind: changes.kind,
          amount_cents: changes.amountCents,
          category: changes.category,
          note: changes.note,
          txn_date: changes.date,
        })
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
      const { data, error } = await transactions()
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

    async listOwn(userId, limit) {
      const { data, error } = await transactions()
        .select(TXN_COLUMNS)
        .eq("user_id", userId)
        .order("txn_date", { ascending: false })
        .limit(limit);
      if (error) throwGenericError();
      return (data ?? []).map(rowToSaved);
    },

    async getSavingsGoalOwn(userId) {
      const { data, error } = await savings()
        .select("user_id,target_cents")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) {
        if (error.code === "PGRST116") return null;
        throwGenericError();
      }
      return data ? { targetCents: data.target_cents } : null;
    },

    async setSavingsGoalOwn(userId, targetCents) {
      const { data, error } = await savings()
        .upsert(
          { user_id: userId, target_cents: targetCents },
          { onConflict: "user_id" },
        )
        .select()
        .single();
      if (error) throwGenericError();
      if (!data) throwGenericError();
      return { targetCents: data.target_cents };
    },
  };
}
