import { isSupabaseConfigured } from "./env";
import { createSupabaseServerClient } from "./server";

/**
 * Verified server-session user, or null when signed out / unavailable /
 * unconfigured. The session cookie gates the lookup; getUser() verifies
 * it against Supabase Auth server-side.
 */
export async function getVerifiedUser(): Promise<{
  id: string;
  email: string | null;
  /** Username chosen at signup (auth metadata), unvalidated raw string. */
  metadataUsername: string | null;
} | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  const metadataUsername =
    typeof user.user_metadata?.username === "string"
      ? user.user_metadata.username
      : null;
  return { id: user.id, email: user.email ?? null, metadataUsername };
}

export async function getVerifiedUserId(): Promise<string | null> {
  const user = await getVerifiedUser();
  return user?.id ?? null;
}
