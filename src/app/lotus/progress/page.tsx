import Link from "next/link";
import { Suspense } from "react";
import { ProgressSummary } from "@/components/progress-summary";
import { LEDGER_REASON_LABELS, getOwnPointsSummary } from "@/lib/points/points-service";
import { createSupabasePointsRepository } from "@/lib/points/supabase-points-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

/**
 * Points & badges (server-authoritative). Balance is derived from the
 * append-only ledger in SQL; badges are awarded in SQL from real
 * activity. Signed-out visitors see an honest sign-in prompt — local
 * progress counts above still work on this device.
 */
async function PointsAccountSection() {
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
      10,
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
          {summary.balance} pts
        </span>
      </h2>
      <p className="motion-note">
        Earned privately on your account (check-in +10 · habit +5 · journal
        +5 · pet +2, up to 50/day). Internal reward only — never bought or
        cashed out.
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

export default function ProgressPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · progress</p>
        <h1 id="page-title">Progress</h1>
        <p className="lede">
          A gentle look back at the care you&apos;ve shown yourself this week —
          evidence of showing up, not a grade.
        </p>
      </section>

      <ProgressSummary />

      <Suspense
        fallback={
          <section className="panel" aria-labelledby="points-loading-heading">
            <h2 id="points-loading-heading">Points &amp; Badges ⭐</h2>
            <p role="status" aria-live="polite">
              Loading your points…
            </p>
          </section>
        }
      >
        <PointsAccountSection />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Read from this device + your account</h2>
        <p>
          The summary above counts what is saved in this browser by
          check-in, habits, journal, and your pet (signed-in cloud copies
          cache here after you visit those pages). Points and badges below
          it are read from your Supabase account with owner-only security.
          Nothing is ranked, shared publicly, or sold — and clearing this
          site&apos;s browser data clears only the on-device copies.
        </p>
      </section>
    </>
  );
}
