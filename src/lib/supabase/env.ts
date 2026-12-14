export type SupabasePublicConfig = {
  url: string;
  publishableKey: string;
};

/**
 * Read only public Supabase config. Never add service-role keys here and
 * never log values. Throws a safe configuration error when unset.
 */
export function getSupabasePublicConfig(
  source: Record<string, string | undefined> = process.env,
): SupabasePublicConfig {
  const url = source.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.",
    );
  }

  return { url, publishableKey };
}

export function isSupabaseConfigured(
  source: Record<string, string | undefined> = process.env,
): boolean {
  try {
    getSupabasePublicConfig(source);
    return true;
  } catch {
    return false;
  }
}