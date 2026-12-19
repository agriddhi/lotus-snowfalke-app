import {
  RHYTHM_METRICS,
  validatePeriodEntry,
  validateRhythmEntry,
  type PeriodEntry,
  type RhythmDraft,
  type RhythmEntry,
} from "@/lib/rhythm";
import { parseDateKey } from "@/lib/habits";

/**
 * Provider-independent server use cases for rhythm + period entries.
 * Period rows are a separate repository/table with independent
 * validation — never joined into public/social features here.
 * Descriptive patterns only: no diagnosis or prediction anywhere.
 */

export type SavedRhythmEntry = RhythmEntry & {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type SavedPeriodEntry = PeriodEntry & {
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type RhythmRepository = {
  upsertOwn(record: RhythmEntry & { userId: string }): Promise<SavedRhythmEntry>;
  listOwn(userId: string, limit: number): Promise<SavedRhythmEntry[]>;
  deleteOwn(userId: string, id: string): Promise<SavedRhythmEntry | null>;
  createPeriodOwn(record: Omit<PeriodEntry, "id"> & { userId: string }): Promise<SavedPeriodEntry>;
  listPeriodOwn(userId: string, limit: number): Promise<SavedPeriodEntry[]>;
  deletePeriodOwn(userId: string, id: string): Promise<SavedPeriodEntry | null>;
};

export class RhythmAuthorizationError extends Error {
  constructor() {
    super("Authentication + rhythm ownership are required.");
    this.name = "RhythmAuthorizationError";
  }
}

export class RhythmValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "RhythmValidationError";
    this.reason = reason;
  }
}

export class RhythmNotFoundError extends Error {
  constructor() {
    super("Rhythm entry not found.");
    this.name = "RhythmNotFoundError";
  }
}

function requireUserId(id: string | null | undefined): string {
  if (!id || id.trim().length === 0) throw new RhythmAuthorizationError();
  return id;
}

function requireOwner(ownerId: string, recordUserId: string): void {
  if (recordUserId !== ownerId) throw new RhythmAuthorizationError();
}

function validateId(id: unknown): string {
  if (typeof id !== "string" || id.trim().length === 0 || id.length > 100) {
    throw new RhythmValidationError("id", "Entry id is invalid.");
  }
  return id;
}

export type SaveRhythmInput = {
  date?: unknown;
  energy?: unknown;
  mood?: unknown;
  focus?: unknown;
  social?: unknown;
  sleepHours?: unknown;
  note?: unknown;
};

function validateRhythmInput(input: SaveRhythmInput): RhythmDraft {
  if (!input || typeof input !== "object") {
    throw new RhythmValidationError("invalid_entry", "Rhythm entry must be an object.");
  }
  const draft: RhythmDraft = {
    date: typeof input.date === "string" ? input.date : "",
    energy: (input.energy ?? null) as RhythmEntry["energy"],
    mood: (input.mood ?? null) as RhythmEntry["mood"],
    focus: (input.focus ?? null) as RhythmEntry["focus"],
    social: (input.social ?? null) as RhythmEntry["social"],
    sleepHours: (input.sleepHours ?? null) as RhythmEntry["sleepHours"],
    note: typeof input.note === "string" ? input.note : "",
  };
  if (typeof input.date !== "string") {
    throw new RhythmValidationError("date", "Choose a valid date.");
  }
  for (const metric of RHYTHM_METRICS) {
    const value = draft[metric];
    if (value !== null && (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 5)) {
      throw new RhythmValidationError(metric, "Ratings must be 1 to 5, or skipped.");
    }
  }
  if (
    draft.sleepHours !== null &&
    (typeof draft.sleepHours !== "number" || !Number.isFinite(draft.sleepHours))
  ) {
    throw new RhythmValidationError("sleepHours", "Sleep hours must be a number or skipped.");
  }
  if (typeof input.note !== "undefined" && typeof input.note !== "string") {
    throw new RhythmValidationError("note", "Note must be text.");
  }
  const problem = validateRhythmEntry(draft);
  if (problem) throw new RhythmValidationError("entry", problem);
  return { ...draft, note: draft.note.trim() };
}

export async function upsertOwnRhythmEntry(
  authenticatedUserId: string | null | undefined,
  input: SaveRhythmInput,
  repository: Pick<RhythmRepository, "upsertOwn">,
): Promise<SavedRhythmEntry> {
  const ownerId = requireUserId(authenticatedUserId);
  const entry = validateRhythmInput(input);
  const saved = await repository.upsertOwn({ userId: ownerId, ...entry });
  requireOwner(ownerId, saved.userId);
  return saved;
}

export async function listOwnRhythmEntries(
  authenticatedUserId: string | null | undefined,
  repository: Pick<RhythmRepository, "listOwn">,
  limit = 100,
): Promise<SavedRhythmEntry[]> {
  const ownerId = requireUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 366) : 100;
  const rows = await repository.listOwn(ownerId, safeLimit);
  for (const row of rows) requireOwner(ownerId, row.userId);
  return [...rows].sort((a, b) => b.date.localeCompare(a.date));
}

export async function deleteOwnRhythmEntry(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<RhythmRepository, "deleteOwn">,
): Promise<SavedRhythmEntry> {
  const ownerId = requireUserId(authenticatedUserId);
  const entryId = validateId(id);
  const deleted = await repository.deleteOwn(ownerId, entryId);
  if (!deleted) throw new RhythmNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}

export type SavePeriodInput = { startDate?: unknown; note?: unknown };

export async function createOwnPeriodEntry(
  authenticatedUserId: string | null | undefined,
  input: SavePeriodInput,
  repository: Pick<RhythmRepository, "createPeriodOwn">,
): Promise<SavedPeriodEntry> {
  const ownerId = requireUserId(authenticatedUserId);
  if (!input || typeof input !== "object") {
    throw new RhythmValidationError("invalid_entry", "Period entry must be an object.");
  }
  const startDate = input.startDate;
  const note = input.note ?? "";
  if (typeof startDate !== "string" || !parseDateKey(startDate)) {
    throw new RhythmValidationError("startDate", "Choose a valid start date.");
  }
  if (typeof note !== "string") {
    throw new RhythmValidationError("note", "Note must be text.");
  }
  const problem = validatePeriodEntry({ startDate, note });
  if (problem) throw new RhythmValidationError("entry", problem);
  const saved = await repository.createPeriodOwn({
    userId: ownerId,
    startDate,
    note: note.trim(),
  });
  requireOwner(ownerId, saved.userId);
  return saved;
}

export async function listOwnPeriodEntries(
  authenticatedUserId: string | null | undefined,
  repository: Pick<RhythmRepository, "listPeriodOwn">,
  limit = 100,
): Promise<SavedPeriodEntry[]> {
  const ownerId = requireUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 366) : 100;
  const rows = await repository.listPeriodOwn(ownerId, safeLimit);
  for (const row of rows) requireOwner(ownerId, row.userId);
  return [...rows].sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export async function deleteOwnPeriodEntry(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<RhythmRepository, "deletePeriodOwn">,
): Promise<SavedPeriodEntry> {
  const ownerId = requireUserId(authenticatedUserId);
  const entryId = validateId(id);
  const deleted = await repository.deletePeriodOwn(ownerId, entryId);
  if (!deleted) throw new RhythmNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}
