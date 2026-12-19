/**
 * Pet companion (Phase 3, local-device slice).
 * One pet, versioned safe localStorage following the check-in/journal/
 * habits pattern. Interactions only ever add kindness: counters go up,
 * the pet is never sad, lonely, hungry-mad, or punishing. No points,
 * accessories, sync, or sharing in this milestone (server ledger later).
 */

export const PET_STORAGE_KIND = "lotus-pet";
export const PET_STORAGE_VERSION = 1;
export const PET_STORAGE_KEY = "lotus-pet-v1";

import {
  isBackgroundId,
  isDecorationId,
  isOutfitId,
  isRoomObjectId,
} from "./accessories/accessories";

export const PET_NAME_MAX = 30;

export type PetState = {
  name: string; // "" until the owner creates/names the pet
  petsGiven: number; // Interact taps, all-time on this device
  treatsGiven: number; // Feed taps, all-time on this device
  lastInteractDate: string | null; // local YYYY-MM-DD
  /** Sanctuary customization (Milestone 7); ids validated against the
   * catalogue in accessories.ts, defaults are the free items. */
  outfitId: string;
  backgroundId: string;
  decorationId: string;
  roomObjectId: string;
};

export const EMPTY_PET: PetState = {
  name: "",
  petsGiven: 0,
  treatsGiven: 0,
  lastInteractDate: null,
  outfitId: "none",
  backgroundId: "meadow",
  decorationId: "none",
  roomObjectId: "none",
};

export const PET_ANIMATIONS = [
  { id: "idle", label: "Idle" },
  { id: "blink", label: "Blink" },
  { id: "walk", label: "Walk" },
  { id: "jump", label: "Jump" },
  { id: "happy", label: "Happy" },
  { id: "sleep", label: "Sleep" },
  { id: "interaction", label: "Interaction" },
] as const;

export type PetAnimation = (typeof PET_ANIMATIONS)[number]["id"];

export function petAnimationLabel(animation: PetAnimation): string {
  return PET_ANIMATIONS.find((entry) => entry.id === animation)?.label ?? animation;
}

export function validatePetName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return "Give your pet a short name first.";
  if (trimmed.length > PET_NAME_MAX) {
    return `Keep the pet's name under ${PET_NAME_MAX} characters.`;
  }
  return null;
}

export function createPet(name: string): PetState {
  return { ...EMPTY_PET, name: name.trim() };
}

export function renamePet(pet: PetState, name: string): PetState {
  return { ...pet, name: name.trim() };
}

export function recordInteract(pet: PetState, todayKey: string): PetState {
  return {
    ...pet,
    petsGiven: pet.petsGiven + 1,
    lastInteractDate: todayKey,
  };
}

export function recordFeed(pet: PetState): PetState {
  return { ...pet, treatsGiven: pet.treatsGiven + 1 };
}

/**
 * Gentle mood from today's local activity count (check-in done,
 * habits ticked, journal saved today) plus interacting today.
 * Wording is deliberately guilt-free: rest is a fine state too.
 */
export function petMoodLabel(pet: PetState, todayKey: string | null, activityToday: number): string {
  if (todayKey !== null && pet.lastInteractDate === todayKey) return "Happy ♡";
  if (activityToday >= 3) return "Delighted ♡";
  if (activityToday >= 1) return "Happy ♡";
  return "Resting peacefully";
}

export function serializePet(pet: PetState): string {
  return JSON.stringify({
    kind: PET_STORAGE_KIND,
    version: PET_STORAGE_VERSION,
    pet,
  });
}

function safeCount(value: unknown): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0
    ? Math.min(value, 1_000_000)
    : 0;
}

/** Safe parse: anything unrecognized becomes EMPTY_PET; never throws. */
export function parsePet(raw: string | null): PetState {
  if (!raw) return { ...EMPTY_PET };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== PET_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== PET_STORAGE_VERSION
    ) {
      return { ...EMPTY_PET };
    }
    const pet = (parsed as { pet?: Partial<PetState> }).pet;
    if (typeof pet !== "object" || pet === null) return { ...EMPTY_PET };
    const name =
      typeof pet.name === "string" && pet.name.trim().length <= PET_NAME_MAX
        ? pet.name.trim()
        : "";
    const lastInteractDate =
      typeof pet.lastInteractDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(pet.lastInteractDate)
        ? pet.lastInteractDate
        : null;
    return {
      name,
      petsGiven: safeCount(pet.petsGiven),
      treatsGiven: safeCount(pet.treatsGiven),
      lastInteractDate,
      outfitId: isOutfitId(pet.outfitId) ? pet.outfitId : EMPTY_PET.outfitId,
      backgroundId: isBackgroundId(pet.backgroundId)
        ? pet.backgroundId
        : EMPTY_PET.backgroundId,
      decorationId: isDecorationId(pet.decorationId)
        ? pet.decorationId
        : EMPTY_PET.decorationId,
      roomObjectId: isRoomObjectId(pet.roomObjectId)
        ? pet.roomObjectId
        : EMPTY_PET.roomObjectId,
    };
  } catch {
    return { ...EMPTY_PET };
  }
}
