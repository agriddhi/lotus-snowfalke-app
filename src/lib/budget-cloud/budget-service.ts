import {
  BUDGET_AMOUNT_MAX_CENTS,
  validateTransaction,
  type Transaction,
  type TransactionKind,
} from "@/lib/budget";

/**
 * Provider-independent server use cases for private budget data.
 * Verified-session ownership only; amounts are integer cents end
 * to end. Financial records are never exposed publicly here.
 */

export type SavedTransaction = Transaction & {
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type TransactionRecord = Omit<
  Transaction,
  "id" | "createdAt" | "updatedAt"
> & { userId: string };

export type TransactionChanges = Omit<Transaction, "id">;

export type BudgetRepository = {
  createOwn(record: TransactionRecord): Promise<SavedTransaction>;
  updateOwn(
    userId: string,
    id: string,
    changes: TransactionChanges,
  ): Promise<SavedTransaction | null>;
  deleteOwn(userId: string, id: string): Promise<SavedTransaction | null>;
  listOwn(userId: string, limit: number): Promise<SavedTransaction[]>;
  getSavingsGoalOwn(userId: string): Promise<{ targetCents: number } | null>;
  setSavingsGoalOwn(userId: string, targetCents: number): Promise<{ targetCents: number }>;
};

export class BudgetAuthorizationError extends Error {
  constructor() {
    super("Authentication + budget ownership are required.");
    this.name = "BudgetAuthorizationError";
  }
}

export class BudgetValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "BudgetValidationError";
    this.reason = reason;
  }
}

export class BudgetNotFoundError extends Error {
  constructor() {
    super("Transaction not found.");
    this.name = "BudgetNotFoundError";
  }
}

function requireUserId(id: string | null | undefined): string {
  if (!id || id.trim().length === 0) throw new BudgetAuthorizationError();
  return id;
}

function requireOwner(ownerId: string, recordUserId: string): void {
  if (recordUserId !== ownerId) throw new BudgetAuthorizationError();
}

function validateId(id: unknown): string {
  if (typeof id !== "string" || id.trim().length === 0 || id.length > 100) {
    throw new BudgetValidationError("id", "Transaction id is invalid.");
  }
  return id;
}

export type SaveTransactionInput = {
  kind?: unknown;
  amountCents?: unknown;
  category?: unknown;
  note?: unknown;
  date?: unknown;
};

function validateTransactionInput(input: SaveTransactionInput): Omit<Transaction, "id"> {
  if (!input || typeof input !== "object") {
    throw new BudgetValidationError("invalid_transaction", "Transaction must be an object.");
  }
  const draft = {
    kind: input.kind as TransactionKind,
    amountCents: input.amountCents as number,
    category: typeof input.category === "string" ? input.category : "",
    note: typeof input.note === "string" ? input.note : "",
    date: typeof input.date === "string" ? input.date : "",
  };
  if (typeof input.note !== "undefined" && typeof input.note !== "string") {
    throw new BudgetValidationError("note", "Note must be text.");
  }
  const problem = validateTransaction({ ...draft, note: draft.note });
  if (problem) throw new BudgetValidationError("transaction", problem);
  return { ...draft, note: draft.note.trim() };
}

export async function createOwnTransaction(
  authenticatedUserId: string | null | undefined,
  input: SaveTransactionInput,
  repository: Pick<BudgetRepository, "createOwn">,
): Promise<SavedTransaction> {
  const ownerId = requireUserId(authenticatedUserId);
  const valid = validateTransactionInput(input);
  const saved = await repository.createOwn({ userId: ownerId, ...valid });
  requireOwner(ownerId, saved.userId);
  return saved;
}

export async function updateOwnTransaction(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  input: SaveTransactionInput,
  repository: Pick<BudgetRepository, "updateOwn">,
): Promise<SavedTransaction> {
  const ownerId = requireUserId(authenticatedUserId);
  const txnId = validateId(id);
  const valid = validateTransactionInput(input);
  const updated = await repository.updateOwn(ownerId, txnId, valid);
  if (!updated) throw new BudgetNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}

export async function deleteOwnTransaction(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<BudgetRepository, "deleteOwn">,
): Promise<SavedTransaction> {
  const ownerId = requireUserId(authenticatedUserId);
  const txnId = validateId(id);
  const deleted = await repository.deleteOwn(ownerId, txnId);
  if (!deleted) throw new BudgetNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}

export async function listOwnTransactions(
  authenticatedUserId: string | null | undefined,
  repository: Pick<BudgetRepository, "listOwn">,
  limit = 200,
): Promise<SavedTransaction[]> {
  const ownerId = requireUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 1000) : 200;
  const rows = await repository.listOwn(ownerId, safeLimit);
  for (const row of rows) requireOwner(ownerId, row.userId);
  return [...rows].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getOwnSavingsGoal(
  authenticatedUserId: string | null | undefined,
  repository: Pick<BudgetRepository, "getSavingsGoalOwn">,
): Promise<number> {
  const ownerId = requireUserId(authenticatedUserId);
  const goal = await repository.getSavingsGoalOwn(ownerId);
  return goal?.targetCents ?? 0;
}

export async function setOwnSavingsGoal(
  authenticatedUserId: string | null | undefined,
  targetCents: unknown,
  repository: Pick<BudgetRepository, "setSavingsGoalOwn">,
): Promise<number> {
  const ownerId = requireUserId(authenticatedUserId);
  if (
    typeof targetCents !== "number" ||
    !Number.isInteger(targetCents) ||
    targetCents < 0 ||
    targetCents > BUDGET_AMOUNT_MAX_CENTS
  ) {
    throw new BudgetValidationError(
      "targetCents",
      "Savings target must be zero or more.",
    );
  }
  const saved = await repository.setSavingsGoalOwn(ownerId, targetCents);
  return saved.targetCents;
}
