import Link from "next/link";
import { LEDGER_REASON_LABELS, getOwnPointsSummary } from "@/lib/points/points-service";
import { createSupabasePointsRepository } from "@/lib/points/supabase-points-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

/**
 * Points & badges (server-authoritative), shared by Progress and
 * Rewards. Balance is derived from the append-only ledger in SQL;
 * badges are awarded in SQL from real activity. Signed-out visitors
 * see an honest sign-in prompt with the earning rules.
 */
export async function PointsPanel() {
  if (!isSupabaseConfigured()) {
    return (
      <section className="panel" aria-labelledby="points-heading">
        <h2 id="points-heading">Points &amp; Badges ⭐</h2>
        <p className="motion-note">
          Points are not configured on this deployment yet. Your local
          progress above still works on this device.
        </p>
      </section>
    );
  }

  const user = await getVerifiedUser().catch(() => null);
  if (!user) {
    return (
      <section className="panel" aria-labelledby="points-heading">
        <h2 id="points-heading">Points &amp; Badges ⭐</h2>
        <p>
          <Link href="/auth/login">Sign in</Link> to earn points privately on
          your account for check-ins (+10), habits (+5 each, once per habit
          per day), journal entries (+5), and pet moments (+2) — up to 50
          points a day. Points are an internal reward only: never bought,
          sold, or cashed out.
        </p>
      </section>
    );
  }

  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) {
    return (
      <section className="panel" aria-labelledby="points-heading">
        <h2 id="points-heading">Points &amp; Badges ⭐</h2>
        <p className="motion-note" role="status">
          Points are unavailable right now — your local progress above still
          works on this device.
        </p>
      </section>
    );
  }

  let summary;
  try {
    summary = await getOwnPointsSummary(
      user.id,
      createSupabasePointsRepository(supabase),
      20,
    );
  } catch {
    return (
      <section className="panel" aria-labelledby="points-heading">
        <h2 id="points-heading">Points &amp; Badges ⭐</h2>
        <p className="motion-note" role="status">
          Your points could not be loaded right now. Nothing was changed —
          try reloading in a moment.
        </p>
      </section>
    );
  }

  return (
    <section className="panel" aria-labelledby="points-heading">
      <h2 id="points-heading">
        Points &amp; Badges ⭐{" "}
        <span className="status-chip status-chip--available">
          {summary.balance} pts balance
        </span>
      </h2>
      <p className="tag-row" aria-label="Points totals">
        <span className="status-chip">Earned all-time: {summary.totalEarned} pts</span>
        <span className="status-chip">Spent all-time: {summary.totalSpent} pts</span>
      </p>
      <p className="motion-note">
        Earned privately on your account (check-in +10 · habit +5 · journal
        +5 · pet +2, up to 50/day). Awards are checked on the trusted
        backend with duplicate protection — replaying an action never
        double-awards. Internal reward only: never bought, sold,
        transferred between users, or cashed out.
      </p>

      <h3>Badges</h3>
      <div className="support-grid">
        {summary.badges.map((badge) => (
          <article className="empty-state" key={badge.id}>
            <p className="home-card-icon" aria-hidden="true">
              {badge.icon}
            </p>
            <h4>
              {badge.name}{" "}
              {badge.earnedAt ? (
                <span className="status-chip status-chip--available">Earned ✓</span>
              ) : (
                <span className="status-chip">Locked</span>
              )}
            </h4>
            <p>{badge.description}</p>
            {badge.earnedAt ? (
              <p className="motion-note">
                Earned{" "}
                {new Date(badge.earnedAt).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })}
              </p>
            ) : null}
          </article>
        ))}
      </div>

      <h3>Recent points</h3>
      {summary.recent.length === 0 ? (
        <p className="motion-note">
          No points yet — save a check-in, tick a habit, write a journal
          entry, or play with your pet while signed in.
        </p>
      ) : (
        <ul className="checkin-history">
          {summary.recent.map((entry) => (
            <li key={entry.id}>
              +{entry.delta} · {LEDGER_REASON_LABELS[entry.reason] ?? entry.reason} ·{" "}
              {entry.referenceDate}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
