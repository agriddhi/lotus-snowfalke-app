import { createClient } from "@supabase/supabase-js";

/**
 * SERVER-ONLY admin helpers. Never import from client components.
 * The service-role key bypasses RLS entirely: it is read only here,
 * only on the server, and only used for the verified caller's own
 * account deletion. It must never be prefixed NEXT_PUBLIC_, never
 * shipped to browsers, and never logged.
 */
export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

/**
 * Delete an auth identity via the Supabase Admin API.
 * Returns false when admin credentials are not configured (the UI
 * then shows an honest "not configured" state). Database rows
 * cascade from auth.users deletion. Throws a generic error on
 * provider failure — raw messages never leak.
 */
export async function deleteAuthUserAsAdmin(userId: string): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return false;

  const admin = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    throw new Error("Account deletion failed.");
  }
  return true;
}
