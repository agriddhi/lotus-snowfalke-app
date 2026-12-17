import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  awardOwnPoints,
  type AwardInput,
  type AwardPointsResult,
} from "./points-service";
import { createSupabasePointsRepository } from "./supabase-points-repository";

/**
 * Best-effort award used by feature server actions AFTER their core
 * save already succeeded. Returns null on any failure (daily-cap
 * refusal is not an error — awardOwnPoints reports awarded:false)
 * so a points hiccup never fails the underlying save. The next
 * successful save replays with the same idempotency key.
 */
export async function tryAwardPoints(
  userId: string,
  input: AwardInput,
): Promise<AwardPointsResult | null> {
  try {
    if (!isSupabaseConfigured()) return null;
    const supabase = await createSupabaseServerClient();
    return await awardOwnPoints(
      userId,
      input,
      createSupabasePointsRepository(supabase),
    );
  } catch {
    return null;
  }
}
