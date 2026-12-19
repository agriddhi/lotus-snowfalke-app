import { isMoodId, type MoodId } from "@/lib/check-in";
import {
  DEFAULT_JOURNAL_COLLECTION,
  JOURNAL_TAG_MAX_LENGTH,
  JOURNAL_TAGS_MAX,
  isJournalCollection,
  normalizeTags,
  validateJournalEntry,
  type JournalCollection,
} from "@/lib/journal";

/**
 * Provider-independent server use cases for private journal entries.
 * `authenticatedUserId` must come from a verified server session
 * (getUser), never from untrusted client input. Ownership is
 * re-checked on every returned row; repository + DB RLS must scope
 * queries to the same owner. Journal text is sensitive: errors here
 * never carry entry content, and raw provider errors stay in the adapter.
 */

export type SavedJournalEntry = {
  id: string;
  userId: string;
  title: string;
  body: string;
  mood: MoodId | null;
  tags: string[];
  favourite: boolean;
  collection: JournalCollection;
  createdAt: string;
  updatedAt: string;
};

export type JournalCreateRecord = {
  userId: string;
  title: string;
  body: string;
  mood: MoodId | null;
  tags: string[];
  favourite: boolean;
  collection: JournalCollection;
};

export type JournalUpdateChanges = {
  title: string;
  body: string;
  mood: MoodId | null;
  tags: string[];
  favourite: boolean;
  collection: JournalCollection;
};

export type JournalRepository = {
  /** Insert one owned entry; database assigns id + timestamps. */
  createOwn(record: JournalCreateRecord): Promise<SavedJournalEntry>;
  /** Return the owner's entry by id, or null. Owner-scoped. */
  getOwnById(userId: string, id: string): Promise<SavedJournalEntry | null>;
  /** Return the owner's entries, newest updated first. Owner-scoped. */
  listOwn(userId: string, limit: number): Promise<SavedJournalEntry[]>;
  /**
   * Atomically apply title/body to the owner's entry, preserving
   * id + created_at and advancing updated_at server-side.
   * Returns null when no owned row matches.
   */
  updateOwn(
    userId: string,
    id: string,
    changes: JournalUpdateChanges,
  ): Promise<SavedJournalEntry | null>;
  /** Atomically delete the owner's entry; null when absent. */
  deleteOwn(userId: string, id: string): Promise<SavedJournalEntry | null>;
};

export class JournalAuthorizationError extends Error {
  constructor() {
    super("Authentication + journal ownership are required.");
    this.name = "JournalAuthorizationError";
  }
}

export class JournalValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "JournalValidationError";
    this.reason = reason;
  }
}

export class JournalNotFoundError extends Error {
  constructor() {
    super("Journal entry not found.");
    this.name = "JournalNotFoundError";
  }
}

export type SaveJournalInput = {
  title?: unknown;
  body?: unknown;
  mood?: unknown;
  tags?: unknown;
  favourite?: unknown;
  collection?: unknown;
};

function requireAuthenticatedUserId(
  authenticatedUserId: string | null | undefined,
): string {
  if (!authenticatedUserId || authenticatedUserId.trim().length === 0) {
    throw new JournalAuthorizationError();
  }
  return authenticatedUserId;
}

function requireOwner(ownerId: string, recordUserId: string): void {
  if (recordUserId !== ownerId) {
    throw new JournalAuthorizationError();
  }
}

function validateEntryId(id: unknown): string {
  if (typeof id !== "string" || id.trim().length === 0 || id.length > 100) {
    throw new JournalValidationError("id", "Journal entry id is invalid.");
  }
  return id;
}

function validateSaveInput(input: SaveJournalInput): JournalUpdateChanges {
  if (!input || typeof input !== "object") {
    throw new JournalValidationError("invalid_entry", "Journal entry must be an object.");
  }
  const title = input.title ?? "";
  const body = input.body;
  if (typeof title !== "string" || typeof body !== "string") {
    throw new JournalValidationError("text", "Journal title and body must be text.");
  }
  const problem = validateJournalEntry({ title, body });
  if (problem) {
    throw new JournalValidationError("entry", problem);
  }

  let mood: MoodId | null = null;
  if (input.mood !== undefined && input.mood !== null) {
    if (!isMoodId(input.mood)) {
      throw new JournalValidationError("mood", "Choose a valid mood tag or none.");
    }
    mood = input.mood;
  }

  let tags: string[] = [];
  if (input.tags !== undefined) {
    if (
      !Array.isArray(input.tags) ||
      input.tags.length > JOURNAL_TAGS_MAX ||
      input.tags.some(
        (tag) =>
          typeof tag !== "string" ||
          tag.trim().length === 0 ||
          tag.trim().length > JOURNAL_TAG_MAX_LENGTH,
      )
    ) {
      throw new JournalValidationError("tags", "Tags must be short words (up to 5).");
    }
    tags = normalizeTags(input.tags as string[]);
  }

  let favourite = false;
  if (input.favourite !== undefined) {
    if (typeof input.favourite !== "boolean") {
      throw new JournalValidationError("favourite", "Favourite must be true or false.");
    }
    favourite = input.favourite;
  }

  let collection: JournalCollection = DEFAULT_JOURNAL_COLLECTION;
  if (input.collection !== undefined) {
    if (!isJournalCollection(input.collection)) {
      throw new JournalValidationError("collection", "Choose a valid collection.");
    }
    collection = input.collection;
  }

  const trimmedTitle = title.trim();
  return {
    title: trimmedTitle.length > 0 ? trimmedTitle : "Untitled entry",
    body: body.trim(),
    mood,
    tags,
    favourite,
    collection,
  };
}

export async function createOwnJournalEntry(
  authenticatedUserId: string | null | undefined,
  input: SaveJournalInput,
  repository: Pick<JournalRepository, "createOwn">,
): Promise<SavedJournalEntry> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const changes = validateSaveInput(input);
  const saved = await repository.createOwn({ userId: ownerId, ...changes });
  requireOwner(ownerId, saved.userId);
  return saved;
}

export async function getOwnJournalEntry(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<JournalRepository, "getOwnById">,
): Promise<SavedJournalEntry> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const entryId = validateEntryId(id);
  const found = await repository.getOwnById(ownerId, entryId);
  if (!found) throw new JournalNotFoundError();
  requireOwner(ownerId, found.userId);
  return found;
}

export async function listOwnJournalEntries(
  authenticatedUserId: string | null | undefined,
  repository: Pick<JournalRepository, "listOwn">,
  limit = 100,
): Promise<SavedJournalEntry[]> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 366) : 100;
  const rows = await repository.listOwn(ownerId, safeLimit);
  for (const row of rows) requireOwner(ownerId, row.userId);
  return [...rows].sort(
    (a, b) =>
      b.updatedAt.localeCompare(a.updatedAt) ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

export async function updateOwnJournalEntry(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  input: SaveJournalInput,
  repository: Pick<JournalRepository, "updateOwn">,
): Promise<SavedJournalEntry> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const entryId = validateEntryId(id);
  const changes = validateSaveInput(input);
  const updated = await repository.updateOwn(ownerId, entryId, changes);
  if (!updated) throw new JournalNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}

export async function deleteOwnJournalEntry(
  authenticatedUserId: string | null | undefined,
  id: unknown,
  repository: Pick<JournalRepository, "deleteOwn">,
): Promise<SavedJournalEntry> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const entryId = validateEntryId(id);
  const deleted = await repository.deleteOwn(ownerId, entryId);
  if (!deleted) throw new JournalNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}
