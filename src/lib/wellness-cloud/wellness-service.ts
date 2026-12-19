import {
  validateSleepEntry,
  type SleepDraft,
  type SleepEntry,
} from "@/lib/wellness";

/**
 * Provider-independent server use cases for private sleep/wellness
 * logs. Verified-session ownership only; errors never carry content.
 */

export type SavedSleepEntry = SleepEntry & {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type SleepUpsertRecord = SleepEntry & { userId: string };

export type WellnessRepository = {
  /** Atomically insert-or-replace the owner's row for that date. */
  upsertOwn(record: SleepUpsertRecord): Promise<SavedSleepEntry>;
  listOwn(userId: string, limit: number): Promise<SavedSleepEntry[]>;
  deleteOwn(userId: string, id: string): Promise<SavedSleepEntry | null>;
};

export class WellnessAuthorizationError extends Error {
  constructor() {
    super("Authentication + wellness ownership are required.");
    this.name = "WellnessAuthorizationError";
  }
}

export class WellnessValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "WellnessValidationError";
    this.reason = reason;
  }
}

export class WellnessNotFoundError extends Error {
  constructor() {
    super("Wellness entry not found.");
    this.name = "WellnessNotFoundError";
  }
}

function requireUserId(id: string | null | undefined): string {
  if (!id || id.trim().length === 0) throw new WellnessAuthorizationError();
  return id;
}

function requireOwner(ownerId: string, recordUserId: string): void {
  if (recordUserId !== ownerId) throw new WellnessAuthorizationError();
}

export type SaveSleepInput = {
  date?: unknown;
  sleepHours?: unknown;
  quality?: unknown;
  note?: unknown;
};

function validateInput(input: SaveSleepInput): SleepDraft {
  if (!input || typeof input !== "object") {
    throw new WellnessValidationError("invalid_entry", "Wellness entry must be an object.");
  }
  const date = input.date;
  const sleepHours = input.sleepHours ?? null;
  const quality = input.quality ?? null;
  const note = input.note ?? "";
  if (typeof date !== "string") {
    throw new WellnessValidationError("date", "Choose a valid date for this sleep entry.");
  }
  if (sleepHours !== null && typeof sleepHours !== "number") {
    throw new WellnessValidationError("sleepHours", "Sleep hours must be a number or skipped.");
  }
  if (quality !== null && typeof quality !== "number") {
    throw new WellnessValidationError("quality", "Sleep quality must be 1 to 5, or skipped.");
  }
  if (typeof note !== "string") {
    throw new WellnessValidationError("note", "Wellness note must be text.");
  }
  const draft: SleepDraft = {
    date,
    sleepHours: sleepHours as number | null,
    quality: quality as number | null,
    note,
  };
  const problem = validateSleepEntry(draft);
  if (problem) throw new WellnessValidationError("entry", problem);
  return { ...draft, note: note.trim() };
}

export async function upsertOwnSleepEntry(
  authenticatedUserId: string | null | undefined,
  input: SaveSleepInput,
  repository: Pick<WellnessRepository, "upsertOwn">,
): Promise<SavedSleepEntry> {
  const ownerId = requireUserId(authenticatedUserId);
  const entry = validateInput(input);
  const saved = await repository.upsertOwn({ userId: ownerId, ...entry });
  requireOwner(ownerId, saved.userId);
  return saved;
}

export async function listOwnSleepEntries(
  authenticatedUserId: string | null | undefined,
  repository: Pick<WellnessRepository, "listOwn">,
  limit = 100,
): Promise<SavedSleepEntry[]> {
  const ownerId = requireUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 366) : 100;
  const rows = await repository.listOwn(ownerId, safeLimit);
  for (const row of rows) requireOwner(ownerId, row.userId);
  return [...rows].sort((a, b) => b.date.localeCompare(a.date));
}

export async function deleteOwnSleepEntry(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<WellnessRepository, "deleteOwn">,
): Promise<SavedSleepEntry> {
  const ownerId = requireUserId(authenticatedUserId);
  if (typeof id !== "string" || id.trim().length === 0 || id.length > 100) {
    throw new WellnessValidationError("id", "Wellness entry id is invalid.");
  }
  const deleted = await repository.deleteOwn(ownerId, id);
  if (!deleted) throw new WellnessNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}
