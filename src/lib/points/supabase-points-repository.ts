import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AwardOutcome,
  EarnedBadgeRow,
  LedgerEntry,
  LedgerReason,
  PointsRepository,
  PointsReason,
} from "./points-service";

/**
 * Supabase/PostgREST implementation of PointsRepository.
 * Earning + badge evaluation go through SECURITY DEFINER RPCs
 * (award_points / award_eligible_badges) pinned to auth.uid();
 * balance is always derived from the ledger in SQL. Direct client
 * writes to points_ledger/user_badges are not granted in the schema.
 */

type LedgerRow = {
  id: string;
  user_id: string;
  delta: number;
  reason: string;
  reference_date: string;
  created_at: string;
};

type AwardRow = {
  awarded: boolean;
  entry_id: string | null;
  delta: number;
  reason: string;
  reference_date: string;
  created_at: string;
};

type BadgeRow = {
  badge_id: string;
  earned_at: string;
};

type DbResult<T> = {
  data: T | null;
  error: { code?: string; message?: string } | null;
};

interface LedgerTableLike {
  select(columns: string): {
    eq(column: string, value: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): { limit(count: number): Promise<DbResult<LedgerRow[]>> };
    };
  };
}

interface BadgesTableLike {
  select(columns: string): {
    eq(column: string, value: string): {
      order(
        column: string,
        options: { ascending: boolean },
      ): PromiseLike<DbResult<BadgeRow[]>>;
    };
  };
}

interface RpcBuilder<T> {
  single(): Promise<DbResult<T>>;
}

interface SupabaseLikeClient {
  from(table: string): LedgerTableLike | BadgesTableLike;
  rpc(fn: string, args: Record<string, unknown>): RpcBuilder<unknown> & PromiseLike<DbResult<unknown>>;
}

const LEDGER_COLUMNS = "id,user_id,delta,reason,reference_date,created_at";

function throwGenericError(): never {
  // Never surface raw provider/DB messages to callers or users.
  throw new Error("Points database operation failed.");
}

export function createSupabasePointsRepository(
  client: SupabaseClient,
): PointsRepository {
  const db = client as unknown as SupabaseLikeClient;
  const ledger = () => db.from("points_ledger") as LedgerTableLike;
  const badges = () => db.from("user_badges") as BadgesTableLike;

  return {
    async awardOwn(userId, input) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const { data, error } = await db
        .rpc("award_points", {
          p_reason: input.reason,
          p_reference_date: input.referenceDate,
          p_idempotency_key: input.idempotencyKey,
        })
        .single();
      if (error) throwGenericError();
      const row = data as AwardRow | null;
      if (!row) throwGenericError();
      const outcome: AwardOutcome = {
        awarded: row.awarded,
        entryId: row.entry_id,
        delta: row.delta,
        reason: row.reason as PointsReason,
        referenceDate: row.reference_date,
        createdAt: row.created_at,
      };
      return outcome;
    },

    async awardBadgesOwn(userId) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const { data, error } = await db.rpc("award_eligible_badges", {});
      if (error) throwGenericError();
      return Array.isArray(data) ? (data as string[]) : [];
    },

    async getBalanceOwn(userId) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const { data, error } = await db.rpc("get_points_balance", {}).single();
      if (error) throwGenericError();
      const balance = typeof data === "number" ? data : Number(data ?? 0);
      return Number.isFinite(balance) ? balance : 0;
    },

    async getTotalsOwn(userId) {
      void userId; // RPC is pinned to auth.uid() in SQL.
      const { data, error } = await db.rpc("get_points_totals", {}).single();
      if (error) throwGenericError();
      const row = data as { earned?: number; spent?: number } | null;
      return {
        earned: Number.isFinite(row?.earned) ? (row?.earned as number) : 0,
        spent: Number.isFinite(row?.spent) ? (row?.spent as number) : 0,
      };
    },

    async listOwn(userId, limit) {
      const { data, error } = await ledger()
        .select(LEDGER_COLUMNS)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throwGenericError();
      return (data ?? []).map(
        (row): LedgerEntry => ({
          id: row.id,
          userId: row.user_id,
          delta: row.delta,
          reason: row.reason as LedgerReason,
          referenceDate: row.reference_date,
          createdAt: row.created_at,
        }),
      );
    },

    async listBadgesOwn(userId) {
      const { data, error } = await badges()
        .select("badge_id,earned_at")
        .eq("user_id", userId)
        .order("earned_at", { ascending: true });
      if (error) throwGenericError();
      return (data ?? []).map(
        (row): EarnedBadgeRow => ({ badgeId: row.badge_id, earnedAt: row.earned_at }),
      );
    },
  };
}
