import {
  parseDateKey,
  validateHabitName,
  type Habit,
} from "@/lib/habits";

/**
 * Provider-independent server use cases for private habits + completions.
 * `authenticatedUserId` must come from a verified server session
 * (getUser), never from untrusted client input. Ownership is
 * re-checked on every returned row; repository + DB RLS must scope
 * queries to the same owner. Errors never carry habit content.
 */

export type SavedHabit = Habit & { userId: string; updatedAt: string };

export type HabitRepository = {
  /** Insert one owned habit (database assigns id + timestamps). */
  createOwn(record: { userId: string; name: string }): Promise<SavedHabit>;
  /** Return the owner's habit incl. completions, or null. Owner-scoped. */
  getOwnById(userId: string, id: string): Promise<SavedHabit | null>;
  /** Return the owner's habits incl. completions, oldest created first. */
  listOwn(userId: string, limit: number): Promise<SavedHabit[]>;
  /** Rename the owner's habit; preserves created_at. Null if absent. */
  renameOwn(userId: string, id: string, name: string): Promise<SavedHabit | null>;
  /**
   * Idempotently set one day's completion on the owner's habit and
   * return the full habit. Null if the habit is absent/not owned.
   */
  setCompletionOwn(
    userId: string,
    habitId: string,
    date: string,
    completed: boolean,
  ): Promise<SavedHabit | null>;
  /** Delete the owner's habit (completions cascade); null if absent. */
  deleteOwn(userId: string, id: string): Promise<SavedHabit | null>;
};

export class HabitAuthorizationError extends Error {
  constructor() {
    super("Authentication + habit ownership are required.");
    this.name = "HabitAuthorizationError";
  }
}

export class HabitValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "HabitValidationError";
    this.reason = reason;
  }
}

export class HabitNotFoundError extends Error {
  constructor() {
    super("Habit not found.");
    this.name = "HabitNotFoundError";
  }
}

function requireAuthenticatedUserId(
  authenticatedUserId: string | null | undefined,
): string {
  if (!authenticatedUserId || authenticatedUserId.trim().length === 0) {
    throw new HabitAuthorizationError();
  }
  return authenticatedUserId;
}

function requireOwner(ownerId: string, recordUserId: string): void {
  if (recordUserId !== ownerId) {
    throw new HabitAuthorizationError();
  }
}

function validateHabitId(id: unknown): string {
  if (typeof id !== "string" || id.trim().length === 0 || id.length > 100) {
    throw new HabitValidationError("id", "Habit id is invalid.");
  }
  return id;
}

function validateName(name: unknown): string {
  if (typeof name !== "string") {
    throw new HabitValidationError("name", "Habit name must be text.");
  }
  const problem = validateHabitName(name);
  if (problem) throw new HabitValidationError("name", problem);
  return name.trim();
}

function validateDateKeyInput(date: unknown): string {
  if (typeof date !== "string" || !parseDateKey(date)) {
    throw new HabitValidationError(
      "date",
      "Completion date must be a valid local date (YYYY-MM-DD).",
    );
  }
  return date;
}

export async function createOwnHabit(
  authenticatedUserId: string | null | undefined,
  name: unknown,
  repository: Pick<HabitRepository, "createOwn">,
): Promise<SavedHabit> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const validName = validateName(name);
  const saved = await repository.createOwn({ userId: ownerId, name: validName });
  requireOwner(ownerId, saved.userId);
  return saved;
}

export async function getOwnHabit(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<HabitRepository, "getOwnById">,
): Promise<SavedHabit> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const habitId = validateHabitId(id);
  const found = await repository.getOwnById(ownerId, habitId);
  if (!found) throw new HabitNotFoundError();
  requireOwner(ownerId, found.userId);
  return found;
}

export async function listOwnHabits(
  authenticatedUserId: string | null | undefined,
  repository: Pick<HabitRepository, "listOwn">,
  limit = 100,
): Promise<SavedHabit[]> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 366) : 100;
  const rows = await repository.listOwn(ownerId, safeLimit);
  for (const row of rows) requireOwner(ownerId, row.userId);
  return [...rows].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function renameOwnHabit(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  name: unknown,
  repository: Pick<HabitRepository, "renameOwn">,
): Promise<SavedHabit> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const habitId = validateHabitId(id);
  const validName = validateName(name);
  const updated = await repository.renameOwn(ownerId, habitId, validName);
  if (!updated) throw new HabitNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}

export async function setOwnHabitCompletion(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  date: unknown,
  completed: unknown,
  repository: Pick<HabitRepository, "setCompletionOwn">,
): Promise<SavedHabit> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const habitId = validateHabitId(id);
  const key = validateDateKeyInput(date);
  if (typeof completed !== "boolean") {
    throw new HabitValidationError("completed", "Completed must be true or false.");
  }
  const updated = await repository.setCompletionOwn(ownerId, habitId, key, completed);
  if (!updated) throw new HabitNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}

export async function deleteOwnHabit(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<HabitRepository, "deleteOwn">,
): Promise<SavedHabit> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const habitId = validateHabitId(id);
  const deleted = await repository.deleteOwn(ownerId, habitId);
  if (!deleted) throw new HabitNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}
