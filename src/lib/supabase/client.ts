import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./env";

/** Browser Supabase client using only public (publishable) config. */
export function createSupabaseBrowserClient() {
  const { url, publishableKey } = getSupabasePublicConfig();
  return createBrowserClient(url, publishableKey);
}