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

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Read from this device only</h2>
        <p>
          This summary counts what is already saved in this browser by
          check-in, habits, journal, and your pet. Nothing is uploaded,
          scored, ranked, or shared. Cloud sync with account-owned,
          row-level security is the later hardening increment — until then,
          clearing this site&apos;s browser data clears these counts too.
        </p>
      </section>
    </>
  );
}
