import {
  isMoodId,
  validateDailyCheckIn,
  type DailyCheckIn,
  type MoodId,
} from "@/lib/check-in";
import { parseDateKey } from "@/lib/habits";

/**
 * Provider-independent server use cases for private check-ins.
 * `authenticatedUserId` must come from a verified server session
 * (getUser), never from untrusted client input. Ownership is
 * re-checked on every returned row; repository + DB RLS must scopely
 * enforce the same owner. Raw provider errors stay with the adapter.
 */

export type SavedCheckIn = DailyCheckIn & {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type CheckInUpsertRecord = DailyCheckIn & { userId: string };

export type CheckInRepository = {
  /**
   * Atomically insert-or-update the owner's check-in for its date
   * (unique user_id + checkin_date). No check-then-insert-only contract.
   */
  upsertOwn(record: CheckInUpsertRecord): Promise<SavedCheckIn>;
  /** Return the owner's check-in for one date, or null. Owner-scoped. */
  getOwnByDate(userId: string, date: string): Promise<SavedCheckIn | null>;
  /** Return the owner's recent check-ins, newest date first. Owner-scoped. */
  listOwn(userId: string, limit: number): Promise<SavedCheckIn[]>;
  /** Atomically delete the owner's check-in for one date; null if absent. */
  deleteOwnByDate(userId: string, date: string): Promise<SavedCheckIn | null>;
};

export class CheckInAuthorizationError extends Error {
  constructor() {
    super("Authentication + check-in ownership are required.");
    this.name = "CheckInAuthorizationError";
  }
}

export class CheckInValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "CheckInValidationError";
    this.reason = reason;
  }
}

export class CheckInConflictError extends Error {
  constructor(message = "A check-in already exists for this day.") {
    super(message);
    this.name = "CheckInConflictError";
  }
}

export class CheckInNotFoundError extends Error {
  constructor() {
    super("Check-in not found.");
    this.name = "CheckInNotFoundError";
  }
}

export type SaveCheckInInput = {
  date?: unknown;
  mood?: unknown;
  energy?: unknown;
  kindStep?: unknown;
  note?: unknown;
};

function requireAuthenticatedUserId(
  authenticatedUserId: string | null | undefined,
): string {
  if (!authenticatedUserId || authenticatedUserId.trim().length === 0) {
    throw new CheckInAuthorizationError();
  }
  return authenticatedUserId;
}

function requireOwner(ownerId: string, recordUserId: string): void {
  if (recordUserId !== ownerId) {
    throw new CheckInAuthorizationError();
  }
}

function validateSaveInput(input: SaveCheckInInput): DailyCheckIn {
  if (!input || typeof input !== "object") {
    throw new CheckInValidationError("invalid_check_in", "Check-in must be an object.");
  }
  if (typeof input.date !== "string" || !parseDateKey(input.date)) {
    throw new CheckInValidationError(
      "date",
      "Check-in date must be a valid local date (YYYY-MM-DD).",
    );
  }
  if (!isMoodId(input.mood)) {
    throw new CheckInValidationError("mood", "Choose how you're feeling today.");
  }
  if (
    typeof input.energy !== "number" ||
    !Number.isInteger(input.energy) ||
    input.energy < 1 ||
    input.energy > 5
  ) {
    throw new CheckInValidationError("energy", "Choose your energy today (1 to 5).");
  }
  const kindStep = input.kindStep ?? "";
  const note = input.note ?? "";
  if (typeof kindStep !== "string" || typeof note !== "string") {
    throw new CheckInValidationError(
      "text",
      "Kind step and note must be text.",
    );
  }
  const problem = validateDailyCheckIn({
    mood: input.mood as MoodId,
    energy: input.energy,
    kindStep,
    note,
  });
  if (problem) {
    throw new CheckInValidationError("check_in", problem);
  }
  return {
    date: input.date,
    mood: input.mood,
    energy: input.energy,
    kindStep: kindStep.trim(),
    note: note.trim(),
  };
}

function validateDateKey(date: unknown): string {
  if (typeof date !== "string" || !parseDateKey(date)) {
    throw new CheckInValidationError(
      "date",
      "Check-in date must be a valid local date (YYYY-MM-DD).",
    );
  }
  return date;
}

/** Save (insert or replace that day's) the authenticated user's check-in. */
export async function saveOwnCheckIn(
  authenticatedUserId: string | null | undefined,
  input: SaveCheckInInput,
  repository: Pick<CheckInRepository, "upsertOwn">,
): Promise<SavedCheckIn> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const entry = validateSaveInput(input);
  const saved = await repository.upsertOwn({ userId: ownerId, ...entry });
  requireOwner(ownerId, saved.userId);
  if (saved.date !== entry.date) {
    throw new CheckInAuthorizationError();
  }
  return saved;
}

/** Load the authenticated user's check-in for one date. */
export async function getOwnCheckIn(
  authenticatedUserId: string | null | undefined,
  date: unknown,
  repository: Pick<CheckInRepository, "getOwnByDate">,
): Promise<SavedCheckIn> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const key = validateDateKey(date);
  const found = await repository.getOwnByDate(ownerId, key);
  if (!found) throw new CheckInNotFoundError();
  requireOwner(ownerId, found.userId);
  return found;
}

/** List the authenticated user's recent check-ins, newest first. */
export async function listOwnCheckIns(
  authenticatedUserId: string | null | undefined,
  repository: Pick<CheckInRepository, "listOwn">,
  limit = 100,
): Promise<SavedCheckIn[]> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 366) : 100;
  const rows = await repository.listOwn(ownerId, safeLimit);
  for (const row of rows) requireOwner(ownerId, row.userId);
  return [...rows].sort((a, b) => b.date.localeCompare(a.date));
}

/** Delete the authenticated user's check-in for one date. */
export async function deleteOwnCheckIn(
  authenticatedUserId: string | null | undefined,
  date: unknown,
  repository: Pick<CheckInRepository, "deleteOwnByDate">,
): Promise<SavedCheckIn> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const key = validateDateKey(date);
  const deleted = await repository.deleteOwnByDate(ownerId, key);
  if (!deleted) throw new CheckInNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}
