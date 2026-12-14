export type SupabasePublicConfig = {
  url: string;
  publishableKey: string;
};

/**
 * Read only public Supabase config. Never add service-role keys here and
 * never log values. Throws a safe configuration error when unset.
 * Direct `process.env.NEXT_PUBLIC_*` access is intentional so Next.js can
 * inline these public values into browser bundles at build time.
 */
export function getSupabasePublicConfig(
  source?: Record<string, string | undefined>,
): SupabasePublicConfig {
  const url = (
    source?.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  )?.trim();
  const publishableKey = (
    source?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.",
    );
  }

  return { url, publishableKey };
}

export function isSupabaseConfigured(
  source?: Record<string, string | undefined>,
): boolean {
  try {
    getSupabasePublicConfig(source);
    return true;
  } catch {
    return false;
  }
}