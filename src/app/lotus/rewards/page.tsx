import Link from "next/link";
import { Suspense } from "react";
import { PointsPanel } from "@/components/points-panel";

export default function RewardsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · rewards</p>
        <h1 id="page-title">Rewards ⭐</h1>
        <p className="lede">
          Your points balance, badges, and recent earnings — earned by
          showing up for yourself, spendable on pet accessories. Internal
          reward only: never bought, sold, or cashed out.
        </p>
      </section>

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

      <section className="panel" aria-labelledby="spend-heading">
        <h2 id="spend-heading">Spend points</h2>
        <p>
          Accessories are bought (with earned points only) and worn on the{" "}
          <Link href="/lotus/pet">Pet page</Link> — Star Clip, Pink Bow,
          Cozy Scarf, and Tiny Crown. Purchases are atomic and
          server-checked; replaying a purchase never double-charges.
        </p>
      </section>
    </>
  );
}
