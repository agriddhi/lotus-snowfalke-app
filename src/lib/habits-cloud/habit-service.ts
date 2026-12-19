import {
  DEFAULT_HABIT_CATEGORY,
  DEFAULT_HABIT_FREQUENCY,
  isHabitCategory,
  isHabitFrequency,
  normalizeScheduledDays,
  parseDateKey,
  validateHabitName,
  validateHabitOptions,
  type Habit,
  type HabitCategory,
  type HabitFrequency,
} from "@/lib/habits";

/**
 * Provider-independent server use cases for private habits + completions.
 * `authenticatedUserId` must come from a verified server session
 * (getUser), never from untrusted client input. Ownership is
 * re-checked on every returned row; repository + DB RLS must scope
 * queries to the same owner. Errors never carry habit content.
 */

export type SavedHabit = Habit & { userId: string; updatedAt: string };

export type HabitCreateRecord = {
  userId: string;
  name: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  scheduledDays: number[];
  reminderTime: string | null;
};

export type HabitUpdateChanges = Omit<HabitCreateRecord, "userId">;

export type HabitOptionsInput = {
  category?: unknown;
  frequency?: unknown;
  scheduledDays?: unknown;
  reminderTime?: unknown;
};

export type HabitRepository = {
  /** Insert one owned habit (database assigns id + timestamps). */
  createOwn(record: HabitCreateRecord): Promise<SavedHabit>;
  /** Return the owner's habit incl. completions, or null. Owner-scoped. */
  getOwnById(userId: string, id: string): Promise<SavedHabit | null>;
  /** Return the owner's habits incl. completions, oldest created first. */
  listOwn(userId: string, limit: number): Promise<SavedHabit[]>;
  /** Rename the owner's habit; preserves created_at. Null if absent. */
  renameOwn(userId: string, id: string, name: string): Promise<SavedHabit | null>;
  /** Full edit (name/category/frequency/schedule/reminder). Null if absent. */
  updateOwn(
    userId: string,
    id: string,
    changes: HabitUpdateChanges,
  ): Promise<SavedHabit | null>;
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

function validateOptionsInput(
  input: HabitOptionsInput | undefined,
): Omit<HabitCreateRecord, "userId" | "name"> {
  const category =
    input?.category === undefined
      ? DEFAULT_HABIT_CATEGORY
      : isHabitCategory(input.category)
        ? input.category
        : (() => {
            throw new HabitValidationError("category", "Choose a valid habit category.");
          })();
  const frequency =
    input?.frequency === undefined
      ? DEFAULT_HABIT_FREQUENCY
      : isHabitFrequency(input.frequency)
        ? input.frequency
        : (() => {
            throw new HabitValidationError("frequency", "Choose a valid habit frequency.");
          })();
  let scheduledDays: number[] = [];
  if (input?.scheduledDays !== undefined) {
    if (
      !Array.isArray(input.scheduledDays) ||
      input.scheduledDays.some(
        (day) => !Number.isInteger(day) || (day as number) < 0 || (day as number) > 6,
      )
    ) {
      throw new HabitValidationError("scheduledDays", "Scheduled days must be weekdays 0–6.");
    }
    scheduledDays = input.scheduledDays as number[];
  }
  const reminderTime =
    input?.reminderTime === undefined ? null : (input.reminderTime as string | null);
  const problem = validateHabitOptions({
    category,
    frequency,
    scheduledDays,
    reminderTime: reminderTime as string | null,
  });
  if (problem) {
    throw new HabitValidationError("options", problem);
  }
  if (reminderTime !== null && typeof reminderTime !== "string") {
    throw new HabitValidationError("reminderTime", "Reminder time must be HH:MM or empty.");
  }
  return {
    category,
    frequency,
    scheduledDays: normalizeScheduledDays(frequency, scheduledDays),
    reminderTime,
  };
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
  options?: HabitOptionsInput,
): Promise<SavedHabit> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const validName = validateName(name);
  const validOptions = validateOptionsInput(options);
  const saved = await repository.createOwn({
    userId: ownerId,
    name: validName,
    ...validOptions,
  });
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

export type UpdateHabitInput = HabitOptionsInput & { name?: unknown };

/** Full edit of the owner's habit (name + category/frequency/schedule/reminder). */
export async function updateOwnHabit(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  input: UpdateHabitInput,
  repository: Pick<HabitRepository, "updateOwn">,
): Promise<SavedHabit> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const habitId = validateHabitId(id);
  if (!input || typeof input !== "object") {
    throw new HabitValidationError("invalid_update", "Habit update must be an object.");
  }
  const validName = validateName(input.name);
  const validOptions = validateOptionsInput(input);
  const updated = await repository.updateOwn(ownerId, habitId, {
    name: validName,
    ...validOptions,
  });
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
