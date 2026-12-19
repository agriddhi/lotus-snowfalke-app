import { parseDateKey } from "@/lib/habits";
import {
  validatePetName,
  type PetState,
} from "@/lib/pet";
import {
  backgroundById,
  decorationById,
  isBackgroundId,
  isDecorationId,
  isOutfitId,
  isRoomObjectId,
  outfitById,
  roomObjectById,
} from "@/lib/accessories/accessories";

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
  /** Update selected sanctuary items; null if pet absent. */
  updateCustomizationOwn(
    userId: string,
    customization: PetCustomization,
  ): Promise<SavedPet | null>;
  /** Sanctuary item ids the owner has purchased (user_accessories). */
  listOwnedItemIdsOwn(userId: string): Promise<string[]>;
};

export type PetCustomization = {
  outfitId: string;
  backgroundId: string;
  decorationId: string;
  roomObjectId: string;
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

function validateCustomization(
  input: {
    outfitId?: unknown;
    backgroundId?: unknown;
    decorationId?: unknown;
    roomObjectId?: unknown;
  },
  ownedIds: readonly string[],
): PetCustomization {
  const outfitId = input.outfitId ?? "none";
  const backgroundId = input.backgroundId ?? "meadow";
  const decorationId = input.decorationId ?? "none";
  const roomObjectId = input.roomObjectId ?? "none";
  if (!isOutfitId(outfitId)) {
    throw new PetValidationError("outfitId", "Unknown outfit.");
  }
  if (!isBackgroundId(backgroundId)) {
    throw new PetValidationError("backgroundId", "Unknown sanctuary background.");
  }
  if (!isDecorationId(decorationId)) {
    throw new PetValidationError("decorationId", "Unknown decoration.");
  }
  if (!isRoomObjectId(roomObjectId)) {
    throw new PetValidationError("roomObjectId", "Unknown room object.");
  }
  const checks: Array<[string, { price: number } | null, string]> = [
    ["outfitId", outfitById(outfitId), "outfit"],
    ["backgroundId", backgroundById(backgroundId), "background"],
    ["decorationId", decorationById(decorationId), "decoration"],
    ["roomObjectId", roomObjectById(roomObjectId), "room object"],
  ];
  const ids = [outfitId, backgroundId, decorationId, roomObjectId];
  for (let i = 0; i < checks.length; i += 1) {
    const [field, definition, label] = checks[i];
    if (definition && definition.price > 0 && !ownedIds.includes(ids[i])) {
      throw new PetValidationError(
        field,
        `That ${label} isn't unlocked yet — buy it in the sanctuary shop first.`,
      );
    }
  }
  return { outfitId, backgroundId, decorationId, roomObjectId };
}

export async function createOwnPet(
  authenticatedUserId: string | null | undefined,
  input: {
    name?: unknown;
    petsGiven?: unknown;
    treatsGiven?: unknown;
    lastInteractDate?: unknown;
    outfitId?: unknown;
    backgroundId?: unknown;
    decorationId?: unknown;
    roomObjectId?: unknown;
  },
  repository: Pick<PetRepository, "createOwn" | "listOwnedItemIdsOwn">,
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
  const ownedIds = await repository.listOwnedItemIdsOwn(ownerId);
  const customization = validateCustomization(input, ownedIds);
  const saved = await repository.createOwn({
    userId: ownerId,
    name,
    petsGiven,
    treatsGiven,
    lastInteractDate,
    ...customization,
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

/**
 * Update the pet's selected sanctuary items. Every priced selection
 * must already be owned (recorded by the spend RPC); free items are
 * always allowed. Clients can never select an item they do not own.
 */
export async function updateOwnPetCustomization(
  authenticatedUserId: string | null | undefined,
  input: {
    outfitId?: unknown;
    backgroundId?: unknown;
    decorationId?: unknown;
    roomObjectId?: unknown;
  },
  repository: Pick<PetRepository, "updateCustomizationOwn" | "listOwnedItemIdsOwn">,
): Promise<SavedPet> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId);
  if (!input || typeof input !== "object") {
    throw new PetValidationError("invalid_customization", "Customization must be an object.");
  }
  const ownedIds = await repository.listOwnedItemIdsOwn(ownerId);
  const customization = validateCustomization(input, ownedIds);
  const updated = await repository.updateCustomizationOwn(ownerId, customization);
  if (!updated) throw new PetNotFoundError();
  requireOwner(ownerId, updated.userId);
  return updated;
}
