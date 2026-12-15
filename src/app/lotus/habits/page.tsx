import { HabitsForm } from "@/components/habits-form";

export default function HabitsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · habit tracker</p>
        <h1 id="page-title">Habit Tracker</h1>
        <p className="lede">
          Gentle daily ticks for the things that care for you. No streaks to
          lose, no scores — a missed day is only an empty dot, never a failure.
        </p>
      </section>

      <HabitsForm />

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private on this device — for now</h2>
        <p>
          In this version habits and completions are saved only in this
          browser on this device. They are not synced to your account,
          shared, or awarded points yet. Private cloud sync (account-owned,
          row-level security) is a later approved increment. Deleting a
          habit above, or clearing this site&apos;s browser data, removes it
          from this device.
        </p>
      </section>
    </>
  );
}
