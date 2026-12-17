/**
 * Account deletion use case (provider-independent core).
 * The `deleter` performs the actual auth-identity deletion
 * (Supabase admin API in production wiring); deleting the auth
 * user cascades every owned row (profile, check-ins, journal,
 * habits+completions, pet, ledger, badges, accessories).
 * This wrapper guarantees: verified-session id only, and raw
 * provider errors never leak to callers.
 */

export type DeleteUserFn = (userId: string) => Promise<void>;

export class DeleteAccountAuthorizationError extends Error {
  constructor() {
    super("Authentication is required to delete an account.");
    this.name = "DeleteAccountAuthorizationError";
  }
}

export async function deleteOwnAccount(
  authenticatedUserId: string | null | undefined,
  deleter: DeleteUserFn,
): Promise<void> {
  if (!authenticatedUserId || authenticatedUserId.trim().length === 0) {
    throw new DeleteAccountAuthorizationError();
  }
  try {
    await deleter(authenticatedUserId.trim());
  } catch {
    throw new Error("Account deletion failed.");
  }
}
