import { PRIVATE_PROFILE_DEFAULTS, type Profile } from "./profile";
import { canPerformProfileAction } from "./profile-policy";
import { validateUsername } from "./username";

export type ProfileRepositoryInsert = Omit<Profile, "createdAt" | "updatedAt">;

export type ProfileRepository = {
  /**
   * Atomically insert one owned profile. The provider/database must enforce
   * unique case-insensitive username + id and translate duplicates to
   * ProfileConflictError; no check-then-insert-only contract.
   */
  insert(record: ProfileRepositoryInsert): Promise<Profile>;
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

/**
 * Provider-independent server use case. `authenticatedUserId` must come from a
 * verified server-side session, never from untrusted client input. The new
 * profile id is exactly that authenticated id; no caller-selected owner id,
 * timestamps, public visibility, or privacy weakening are accepted.
 */
export async function createOwnProfile(
  authenticatedUserId: string | null | undefined,
  username: unknown,
  repository: ProfileRepository,
): Promise<Profile> {
  if (
    !authenticatedUserId ||
    authenticatedUserId.trim().length === 0 ||
    !canPerformProfileAction(authenticatedUserId, authenticatedUserId, "create")
  ) {
    throw new ProfileAuthorizationError();
  }

  const validation = validateUsername(username);

  if (!validation.ok) {
    throw new ProfileValidationError(validation.reason, validation.message);
  }

  // Rely on atomic DB uniqueness + id constraints, not check-then-insert.
  // Caller maps provider duplicates to ProfileConflictError; raw DB errors
  // must not leak private/sensitive details to users.
  return repository.insert({
    id: authenticatedUserId,
    username: validation.username,
    ...PRIVATE_PROFILE_DEFAULTS,
  });
}