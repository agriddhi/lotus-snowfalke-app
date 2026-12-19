import {
  PURCHASABLE_ITEMS,
  accessoryById,
  type AccessoryDefinition,
} from "./accessories";

/**
 * Provider-independent server use cases for accessory ownership.
 * Spending is atomic in SQL (spend_accessory RPC): balance check,
 * ledger debit, and ownership insert happen in one transaction
 * pinned to auth.uid(). Clients can never insert ownership or
 * ledger rows directly (no grants in schema).
 */

export type OwnedAccessoryRow = {
  accessoryId: string;
  purchasedAt: string;
};

export type AccessoryPurchaseOutcome = {
  spent: boolean;
  alreadyOwned: boolean;
  entryId: string | null;
  delta: number;
  reason: string;
  referenceDate: string;
  createdAt: string;
};

export type AccessoryRepository = {
  listCatalogue(): Promise<AccessoryDefinition[]>;
  listOwnedOwn(userId: string): Promise<OwnedAccessoryRow[]>;
  purchaseOwn(
    userId: string,
    accessoryId: string,
    idempotencyKey: string,
  ): Promise<AccessoryPurchaseOutcome>;
  getBalanceOwn(userId: string): Promise<number>;
};

export class AccessoryAuthorizationError extends Error {
  constructor() {
    super("Authentication + accessory ownership are required.");
    this.name = "AccessoryAuthorizationError";
  }
}

export class AccessoryValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "AccessoryValidationError";
    this.reason = reason;
  }
}

export class InsufficientPointsError extends Error {
  constructor() {
    super("Not enough points yet — keep going, you're doing great ♡");
    this.name = "InsufficientPointsError";
  }
}

function requireAuthenticatedUserId(
  authenticatedUserId: string | null | undefined,
): string {
  if (!authenticatedUserId || authenticatedUserId.trim().length === 0) {
    throw new AccessoryAuthorizationError();
  }
  return authenticatedUserId;
}

function validateAccessoryId(id: unknown): string {
  if (typeof id !== "string" || !accessoryById(id)) {
    throw new AccessoryValidationError("accessory", "Unknown accessory.");
  }
  return id;
}

export type AccessoryStatus = AccessoryDefinition & {
  owned: boolean;
  purchasedAt: string | null;
};

/** Catalogue merged with the caller's ownership (unknown ids dropped). */
export async function getOwnAccessories(
  authenticatedUserId: string | null | undefined,
  repository: Pick<AccessoryRepository, "listCatalogue" | "listOwnedOwn">,
): Promise<AccessoryStatus[]> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  void ownerId;
  const [catalogue, ownedRows] = await Promise.all([
    repository.listCatalogue(),
    repository.listOwnedOwn(ownerId),
  ]);
  const purchasedAtById = new Map(
    ownedRows.map((row) => [row.accessoryId, row.purchasedAt]),
  );
  // Prefer the DB catalogue when present; fall back to the static list.
  const definitions = catalogue.length > 0 ? catalogue : [...PURCHASABLE_ITEMS];
  return definitions.map((definition) => ({
    ...definition,
    owned: purchasedAtById.has(definition.id),
    purchasedAt: purchasedAtById.get(definition.id) ?? null,
  }));
}

export type PurchaseAccessoryResult = {
  purchased: boolean;
  alreadyOwned: boolean;
  amount: number;
  balance: number;
  ownedIds: string[];
};

/**
 * Buy an accessory with earned points. Idempotent per accessory:
 * replaying returns alreadyOwned with no second charge. Insufficient
 * balance raises InsufficientPointsError (mapped by the adapter from
 * the RPC's fixed message; raw provider text never reaches users).
 */
export async function purchaseOwnAccessory(
  authenticatedUserId: string | null | undefined,
  accessoryId: unknown,
  repository: Pick<
    AccessoryRepository,
    "purchaseOwn" | "listOwnedOwn" | "getBalanceOwn"
  >,
): Promise<PurchaseAccessoryResult> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const validId = validateAccessoryId(accessoryId);
  const outcome = await repository.purchaseOwn(
    ownerId,
    validId,
    `accessory:${validId}`,
  );
  const [ownedRows, balance] = await Promise.all([
    repository.listOwnedOwn(ownerId),
    repository.getBalanceOwn(ownerId),
  ]);
  return {
    purchased: outcome.spent,
    alreadyOwned: outcome.alreadyOwned,
    amount: outcome.spent ? Math.abs(outcome.delta) : 0,
    balance,
    ownedIds: ownedRows.map((row) => row.accessoryId),
  };
}
