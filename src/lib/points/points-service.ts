import { parseDateKey } from "@/lib/habits";
import { BADGES, badgeById, type BadgeDefinition } from "./badges";

/**
 * Provider-independent server use cases for the points ledger + badges.
 * `authenticatedUserId` must come from a verified server session
 * (getUser), never from untrusted client input. Balances are always
 * derived server-side from the append-only ledger — clients can
 * neither set a balance nor insert ledger rows (no insert grant;
 * earning goes through the award_points RPC only).
 */

export const POINTS_REASONS = [
  "daily_checkin",
  "habit_completion",
  "journal_entry",
  "pet_interaction",
  "pet_treat",
] as const;

export type PointsReason = (typeof POINTS_REASONS)[number];

/** Display mirror of the SQL award amounts (server remains authoritative). */
export const POINT_AMOUNTS: Record<PointsReason, number> = {
  daily_checkin: 10,
  habit_completion: 5,
  journal_entry: 5,
  pet_interaction: 2,
  pet_treat: 2,
};

export const REASON_LABELS: Record<PointsReason, string> = {
  daily_checkin: "Daily check-in",
  habit_completion: "Habit completed",
  journal_entry: "Journal entry",
  pet_interaction: "Pet interaction",
  pet_treat: "Pet treat",
};

/** Ledger rows can also carry spending reasons (negative deltas). */
export type LedgerReason = PointsReason | "accessory_purchase";

export const LEDGER_REASON_LABELS: Record<LedgerReason, string> = {
  ...REASON_LABELS,
  accessory_purchase: "Accessory purchase",
};

export function isPointsReason(value: unknown): value is PointsReason {
  return (
    typeof value === "string" &&
    (POINTS_REASONS as readonly string[]).includes(value)
  );
}

export type AwardInput = {
  reason: unknown;
  referenceDate: unknown;
  idempotencyKey: unknown;
};

export type AwardOutcome = {
  awarded: boolean;
  entryId: string | null;
  delta: number;
  reason: PointsReason;
  referenceDate: string;
  createdAt: string;
};

export type LedgerEntry = {
  id: string;
  userId: string;
  delta: number;
  reason: LedgerReason;
  referenceDate: string;
  createdAt: string;
};

export type EarnedBadgeRow = {
  badgeId: string;
  earnedAt: string;
};

export type PointsRepository = {
  /** Atomic idempotent award via DB RPC. delta=0 + entryId null = daily cap. */
  awardOwn(userId: string, input: Required<AwardInput> & { reason: PointsReason }): Promise<AwardOutcome>;
  /** Evaluate + award all newly-eligible badges; returns new badge ids. */
  awardBadgesOwn(userId: string): Promise<string[]>;
  /** Server-derived balance (sum of ledger deltas). */
  getBalanceOwn(userId: string): Promise<number>;
  /** Lifetime sums from the ledger (positive = earned, negative = spent). */
  getTotalsOwn(userId: string): Promise<{ earned: number; spent: number }>;
  /** Recent ledger entries, newest first. Owner-scoped. */
  listOwn(userId: string, limit: number): Promise<LedgerEntry[]>;
  /** Earned badge rows for the owner. */
  listBadgesOwn(userId: string): Promise<EarnedBadgeRow[]>;
};

export class PointsAuthorizationError extends Error {
  constructor() {
    super("Authentication + points ownership are required.");
    this.name = "PointsAuthorizationError";
  }
}

export class PointsValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "PointsValidationError";
    this.reason = reason;
  }
}

function requireAuthenticatedUserId(
  authenticatedUserId: string | null | undefined,
): string {
  if (!authenticatedUserId || authenticatedUserId.trim().length === 0) {
    throw new PointsAuthorizationError();
  }
  return authenticatedUserId;
}

function validateAwardInput(input: AwardInput): Required<AwardInput> & { reason: PointsReason } {
  if (!input || typeof input !== "object") {
    throw new PointsValidationError("invalid_award", "Award must be an object.");
  }
  if (!isPointsReason(input.reason)) {
    throw new PointsValidationError("reason", "Unknown points reason.");
  }
  if (typeof input.referenceDate !== "string" || !parseDateKey(input.referenceDate)) {
    throw new PointsValidationError(
      "referenceDate",
      "Reference date must be a valid local date (YYYY-MM-DD).",
    );
  }
  if (
    typeof input.idempotencyKey !== "string" ||
    input.idempotencyKey.trim().length === 0 ||
    input.idempotencyKey.length > 120 ||
    !/^[A-Za-z0-9:_-]+$/.test(input.idempotencyKey)
  ) {
    throw new PointsValidationError("idempotencyKey", "Idempotency key is invalid.");
  }
  return {
    reason: input.reason,
    referenceDate: input.referenceDate,
    idempotencyKey: input.idempotencyKey,
  };
}

export type AwardPointsResult = {
  awarded: boolean;
  amount: number;
  balance: number;
  newBadges: string[];
};

/**
 * Award points idempotently, then evaluate badges and read the
 * server-derived balance. Replaying the same idempotency key never
 * double-awards; hitting the daily cap awards nothing.
 */
export async function awardOwnPoints(
  authenticatedUserId: string | null | undefined,
  input: AwardInput,
  repository: Pick<PointsRepository, "awardOwn" | "awardBadgesOwn" | "getBalanceOwn">,
): Promise<AwardPointsResult> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const valid = validateAwardInput(input);
  const outcome = await repository.awardOwn(ownerId, valid);
  const newBadges = outcome.awarded
    ? await repository.awardBadgesOwn(ownerId)
    : [];
  const balance = await repository.getBalanceOwn(ownerId);
  return {
    awarded: outcome.awarded,
    amount: outcome.awarded ? outcome.delta : 0,
    balance,
    newBadges,
  };
}

export type BadgeStatus = BadgeDefinition & { earnedAt: string | null };

export type PointsSummary = {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  recent: Array<Omit<LedgerEntry, "userId">>;
  badges: BadgeStatus[];
};

export async function getOwnPointsSummary(
  authenticatedUserId: string | null | undefined,
  repository: Pick<
    PointsRepository,
    "getBalanceOwn" | "listOwn" | "listBadgesOwn" | "getTotalsOwn"
  >,
  limit = 20,
): Promise<PointsSummary> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 100) : 20;
  const [balance, recent, earnedRows, totals] = await Promise.all([
    repository.getBalanceOwn(ownerId),
    repository.listOwn(ownerId, safeLimit),
    repository.listBadgesOwn(ownerId),
    repository.getTotalsOwn(ownerId),
  ]);
  for (const entry of recent) {
    if (entry.userId !== ownerId) throw new PointsAuthorizationError();
  }
  const earnedAtById = new Map(
    earnedRows.map((row) => [row.badgeId, row.earnedAt]),
  );
  return {
    balance,
    totalEarned: totals.earned,
    totalSpent: totals.spent,
    recent: recent.map((entry) => ({
      id: entry.id,
      delta: entry.delta,
      reason: entry.reason,
      referenceDate: entry.referenceDate,
      createdAt: entry.createdAt,
    })),
    badges: BADGES.map((definition) => ({
      ...definition,
      earnedAt: earnedAtById.get(definition.id) ?? null,
    })).filter((badge) => badgeById(badge.id) !== null),
  };
}
