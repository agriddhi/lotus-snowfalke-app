import { parseDateKey } from "@/lib/habits";
import {
  validatePetName,
  type PetState,
} from "@/lib/pet";

/**
 * Provider-independent server use cases for the private pet companion.
 * `authenticatedUserId` must come from a verified server session
 * (getUser), never from untrusted client input. Counter increments
 * happen atomically in the database (repository RPCs); clients never
 * set counters directly after creation. No points/accessories here.
 */

export type SavedPet = PetState & {
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export type PetCreateRecord = PetState & { userId: string };

export type PetRepository = {
  /** Insert the owner's single pet row (counters may seed from local). */
  createOwn(record: PetCreateRecord): Promise<SavedPet>;
  /** Return the owner's pet, or null. Owner-scoped. */
  getOwn(userId: string): Promise<SavedPet | null>;
  /** Rename the owner's pet; null when absent. */
  renameOwn(userId: string, name: string): Promise<SavedPet | null>;
  /** Atomically pets+1 and stamps last_interact_date. Null if absent. */
  recordInteractionOwn(userId: string, date: string): Promise<SavedPet | null>;
  /** Atomically treats+1. Null if absent. */
  recordTreatOwn(userId: string): Promise<SavedPet | null>;
  /** Delete the owner's pet row; null if absent. */
  deleteOwn(userId: string): Promise<SavedPet | null>;
};

export class PetAuthorizationError extends Error {
  constructor() {
    super("Authentication + pet ownership are required.");
    this.name = "PetAuthorizationError";
  }
}

export class PetValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "PetValidationError";
    this.reason = reason;
  }
}

export class PetNotFoundError extends Error {
  constructor() {
    super("Pet not found.");
    this.name = "PetNotFoundError";
  }
}

function requireAuthenticatedUserId(
  authenticatedUserId: string | null | undefined,
): string {
  if (!authenticatedUserId || authenticatedUserId.trim().length === 0) {
    throw new PetAuthorizationError();
  }
  return authenticatedUserId;
}

function requireOwner(ownerId: string, recordUserId: string): void {
  if (recordUserId !== ownerId) {
    throw new PetAuthorizationError();
  }
}

function validateName(name: unknown): string {
  if (typeof name !== "string") {
    throw new PetValidationError("name", "Pet name must be text.");
  }
  const problem = validatePetName(name);
  if (problem) throw new PetValidationError("name", problem);
  return name.trim();
}

function validateCount(value: unknown, field: string): number {
  if (value === undefined) return 0;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 1_000_000) {
    throw new PetValidationError(field, "Pet counters must be whole numbers.");
  }
  return value;
}

export async function createOwnPet(
  authenticatedUserId: string | null | undefined,
  input: { name?: unknown; petsGiven?: unknown; treatsGiven?: unknown; lastInteractDate?: unknown },
  repository: Pick<PetRepository, "createOwn">,
): Promise<SavedPet> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  if (!input || typeof input !== "object") {
    throw new PetValidationError("invalid_pet", "Pet must be an object.");
  }
  const name = validateName(input.name);
  const petsGiven = validateCount(input.petsGiven, "petsGiven");
  const treatsGiven = validateCount(input.treatsGiven, "treatsGiven");
  let lastInteractDate: string | null = null;
  if (input.lastInteractDate !== undefined && input.lastInteractDate !== null) {
    if (typeof input.lastInteractDate !== "string" || !parseDateKey(input.lastInteractDate)) {
      throw new PetValidationError("lastInteractDate", "Last interaction date is invalid.");
    }
    lastInteractDate = input.lastInteractDate;
  }
  const saved = await repository.createOwn({
    userId: ownerId,
    name,
    petsGiven,
    treatsGiven,
    lastInteractDate,
  });
  requireOwner(ownerId, saved.userId);
  return saved;
}

export async function getOwnPet(
  authenticatedUserId: string | null | undefined,
  repository: Pick<PetRepository, "getOwn">,
): Promise<SavedPet> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const found = await repository.getOwn(ownerId);
  if (!found) throw new PetNotFoundError();
  requireOwner(ownerId, found.userId);
  return found;
}

export async function renameOwnPet(
  authenticatedUserId: string | null | undefined,
  name: unknown,
  repository: Pick<PetRepository, "renameOwn">,
): Promise<SavedPet> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const validName = validateName(name);
  const updated = await repository.renameOwn(ownerId, validName);
  if (!updated) throw new PetNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}

export async function interactOwnPet(
  authenticatedUserId: string | null | undefined,
  date: unknown,
  repository: Pick<PetRepository, "recordInteractionOwn">,
): Promise<SavedPet> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  if (typeof date !== "string" || !parseDateKey(date)) {
    throw new PetValidationError("date", "Interaction date must be a valid local date (YYYY-MM-DD).");
  }
  const updated = await repository.recordInteractionOwn(ownerId, date);
  if (!updated) throw new PetNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}

export async function feedOwnPet(
  authenticatedUserId: string | null | undefined,
  repository: Pick<PetRepository, "recordTreatOwn">,
): Promise<SavedPet> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const updated = await repository.recordTreatOwn(ownerId);
  if (!updated) throw new PetNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}

export async function deleteOwnPet(
  authenticatedUserId: string | null | undefined,
  repository: Pick<PetRepository, "deleteOwn">,
): Promise<SavedPet> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  const deleted = await repository.deleteOwn(ownerId);
  if (!deleted) throw new PetNotFoundError();
  requireOwner(ownerId, deleted.userId);
  return deleted;
}
