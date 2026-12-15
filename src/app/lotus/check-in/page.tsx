import { CheckInForm } from "@/components/check-in-form";

export default function CheckInPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · first feature</p>
        <h1 id="page-title">Daily Check-in</h1>
        <p className="lede">
          A gentle minute for mood, energy, and one kind next step. No streaks,
          no scores, no shame for a hard day.
        </p>
      </section>

      <CheckInForm />

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private on this device — for now</h2>
        <p>
          In this version your check-in is saved only in this browser on this
          device. It is not sent to Supabase, not shared, and not used for
          points yet. Private cloud sync (account-owned, row-level security)
          is the next approved increment. Deleting today&apos;s entry above, or
          clearing this site&apos;s browser data, removes it from this device.
        </p>
      </section>
    </>
  );
}
