import Link from "next/link";
import { Suspense } from "react";
import { PointsPanel } from "@/components/points-panel";
import { ProgressSummary } from "@/components/progress-summary";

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
        <PointsPanel />
      </Suspense>

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Read from this device + your account</h2>
        <p>
          The summary above counts what is saved in this browser by
          check-in, habits, journal, and your pet (signed-in cloud copies
          cache here after you visit those pages). Points and badges below
          it are read from your Supabase account with owner-only security.
          Nothing is ranked, shared publicly, or sold — and clearing this
          site&apos;s browser data clears only the on-device copies.{" "}
          <Link href="/lotus/pet">Spend points on pet accessories →</Link>
        </p>
      </section>
    </>
  );
}
