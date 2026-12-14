import { PRIVATE_PROFILE_DEFAULTS, type Profile } from "./profile";
import {
  canPerformProfileAction,
  type ProfileAction,
} from "./profile-policy";
import { validateUsername } from "./username";

export type ProfileRepositoryInsert = Omit<Profile, "createdAt" | "updatedAt">;

export type ProfileRepositoryUpdate = Partial<
  Pick<
    Profile,
    | "username"
    | "journalPrivate"
    | "checkInsPrivate"
    | "healthDataOptIn"
    | "sensitiveModulesEnabled"
    | "remindersEnabled"
  >
>;

export type ProfileRepository = {
  /**
   * Atomically insert one owned profile. The provider/database must enforce
   * unique case-insensitive username + id and translate duplicates to
   * ProfileConflictError; no check-then-insert-only contract.
   */
  insert(record: ProfileRepositoryInsert): Promise<Profile>;
  /**
   * Return the profile for exactly `id`, or null. Providers must scope this
   * query to the authenticated owner (RLS) — never trust a client-supplied id.
   */
  getById(id: string): Promise<Profile | null>;
  /**
   * Atomically apply `changes` to profile `id` only. The provider/database
   * must scope to the authenticated owner (RLS), preserve id + created_at,
   * set updated_at server-side, enforce case-insensitive username uniqueness,
   * keep profile_visibility = 'private', and translate duplicates to
   * ProfileConflictError / missing rows to ProfileNotFoundError.
   */
  updateOwn(
    id: string,
    changes: ProfileRepositoryUpdate,
  ): Promise<Profile>;
  /**
   * Atomically delete profile `id` only and return the deleted row. The
   * provider/database must scope to the authenticated owner (RLS) and
   * translate missing rows to ProfileNotFoundError. Deleting a profile row
   * is NOT account deletion: the auth identity is managed separately.
   */
  deleteOwn(id: string): Promise<Profile>;
};

export class ProfileAuthorizationError extends Error {
  constructor() {
    super("Authentication + profile ownership are required.");
    this.name = "ProfileAuthorizationError";
  }
}

export class ProfileValidationError extends Error {
  readonly reason: string;

  constructor(reason: string, message: string) {
    super(message);
    this.name = "ProfileValidationError";
    this.reason = reason;
  }
}

export class ProfileConflictError extends Error {
  constructor(message = "Profile or username already exists.") {
    super(message);
    this.name = "ProfileConflictError";
  }
}

export class ProfileNotFoundError extends Error {
  constructor() {
    super("Profile not found.");
    this.name = "ProfileNotFoundError";
  }
}

export type ProfileUpdateInput = {
  username?: unknown;
  journalPrivate?: boolean;
  checkInsPrivate?: boolean;
  healthDataOptIn?: boolean;
  sensitiveModulesEnabled?: boolean;
  remindersEnabled?: boolean;
};

function requireAuthenticatedUserId(
  authenticatedUserId: string | null | undefined,
  action: ProfileAction,
): string {
  if (
    !authenticatedUserId ||
    authenticatedUserId.trim().length === 0 ||
    !canPerformProfileAction(authenticatedUserId, authenticatedUserId, action)
  ) {
    throw new ProfileAuthorizationError();
  }

  return authenticatedUserId;
}

const IMMUTABLE_UPDATE_FIELDS = [
  "id",
  "createdAt",
  "updatedAt",
  "created_at",
  "updated_at",
  "usernameLower",
  "username_lower",
] as const;

const BOOLEAN_UPDATE_FIELDS = [
  "journalPrivate",
  "checkInsPrivate",
  "healthDataOptIn",
  "sensitiveModulesEnabled",
  "remindersEnabled",
] as const;

function buildProfileUpdate(
  input: ProfileUpdateInput,
): ProfileRepositoryUpdate {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new ProfileValidationError(
      "invalid_update",
      "Profile update must be an object.",
    );
  }

  const record = input as Record<string, unknown>;

  for (const field of IMMUTABLE_UPDATE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(record, field)) {
      throw new ProfileValidationError(
        "immutable_field",
        "Profile id and timestamps cannot be changed.",
      );
    }
  }

  if (Object.prototype.hasOwnProperty.call(record, "profileVisibility")) {
    throw new ProfileValidationError(
      "immutable_field",
      "Profile visibility cannot be changed in this milestone.",
    );
  }

  const changes: ProfileRepositoryUpdate = {};

  if (Object.prototype.hasOwnProperty.call(record, "username")) {
    const validation = validateUsername(record.username);

    if (!validation.ok) {
      throw new ProfileValidationError(validation.reason, validation.message);
    }

    changes.username = validation.username;
  }

  for (const field of BOOLEAN_UPDATE_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(record, field)) {
      continue;
    }

    const value = record[field];

    if (typeof value !== "boolean") {
      throw new ProfileValidationError(
        field,
        "Privacy choices must be true or false.",
      );
    }

    changes[field] = value;
  }

  if (Object.keys(changes).length === 0) {
    throw new ProfileValidationError(
      "empty_update",
      "No supported profile changes were provided.",
    );
  }

  return changes;
}

/**
 * Provider-independent server use case. `authenticatedUserId` must come from a
 * verified server-side session, never from untrusted client input. The new
 * profile id is exactly that authenticated id; no caller-selected owner id,
 * timestamps, public visibility, or privacy weakening are accepted.
 */
export async function createOwnProfile(
  authenticatedUserId: string | null | undefined,
  username: unknown,
  repository: Pick<ProfileRepository, "insert">,
): Promise<Profile> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId, "create");

  const validation = validateUsername(username);

  if (!validation.ok) {
    throw new ProfileValidationError(validation.reason, validation.message);
  }

  // Rely on atomic DB uniqueness + id constraints, not check-then-insert.
  // Caller maps provider duplicates to ProfileConflictError; raw DB errors
  // must not leak private/sensitive details to users.
  return repository.insert({
    id: ownerId,
    username: validation.username,
    ...PRIVATE_PROFILE_DEFAULTS,
  });
}

/**
 * Return the authenticated user's own profile. The id is derived from the
 * verified server session only — never from client input — and ownership is
 * re-checked even if a repository returns another user's row.
 */
export async function getOwnProfile(
  authenticatedUserId: string | null | undefined,
  repository: Pick<ProfileRepository, "getById">,
): Promise<Profile> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId, "read");
  const profile = await repository.getById(ownerId);

  if (!profile) {
    throw new ProfileNotFoundError();
  }

  if (!canPerformProfileAction(ownerId, profile.id, "read")) {
    throw new ProfileAuthorizationError();
  }

  return profile;
}

/**
 * Update the authenticated user's own profile. Only whitelisted fields may
 * change; id, timestamps, and visibility are immutable here. Persistence,
 * uniqueness, timestamps, and RLS ownership remain provider/database duties.
 */
export async function updateOwnProfile(
  authenticatedUserId: string | null | undefined,
  input: ProfileUpdateInput,
  repository: Pick<ProfileRepository, "updateOwn">,
): Promise<Profile> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId, "update");
  const changes = buildProfileUpdate(input);
  const updated = await repository.updateOwn(ownerId, changes);

  if (!updated) {
    throw new ProfileNotFoundError();
  }

  if (!canPerformProfileAction(ownerId, updated.id, "update")) {
    throw new ProfileAuthorizationError();
  }

  return updated;
}

/**
 * Delete the authenticated user's own profile row. This does not delete the
 * auth account, sessions, backups, or retained ledger/audit records — those
 * require separate approved account-deletion flows. Ownership is re-checked
 * on the returned row; provider/RLS scoping remains authoritative.
 */
export async function deleteOwnProfile(
  authenticatedUserId: string | null | undefined,
  repository: Pick<ProfileRepository, "deleteOwn">,
): Promise<Profile> {
  const ownerId = requireAuthenticatedUserId(authenticatedUserId, "delete");
  const deleted = await repository.deleteOwn(ownerId);

  if (!deleted) {
    throw new ProfileNotFoundError();
  }

  if (!canPerformProfileAction(ownerId, deleted.id, "delete")) {
    throw new ProfileAuthorizationError();
  }

  return deleted;
}