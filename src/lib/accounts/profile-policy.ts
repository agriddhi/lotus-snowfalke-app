export type ProfileAction = "read" | "create" | "update" | "delete";

const PROFILE_ACTIONS: readonly ProfileAction[] = [
  "read",
  "create",
  "update",
  "delete",
];

/**
 * Provider-independent check for server code. Database RLS must independently
 * enforce the same ownership rule; hiding UI controls is never sufficient.
 */
export function canPerformProfileAction(
  authenticatedUserId: string | null | undefined,
  profileOwnerId: string,
  action: ProfileAction,
): boolean {
  return (
    Boolean(authenticatedUserId) &&
    authenticatedUserId === profileOwnerId &&
    PROFILE_ACTIONS.includes(action)
  );
}

export function canReadOwnProfile(
  authenticatedUserId: string | null | undefined,
  profileOwnerId: string,
) {
  return canPerformProfileAction(authenticatedUserId, profileOwnerId, "read");
}

export function canUpdateOwnProfile(
  authenticatedUserId: string | null | undefined,
  profileOwnerId: string,
) {
  return canPerformProfileAction(authenticatedUserId, profileOwnerId, "update");
}
