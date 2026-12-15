import { JournalForm } from "@/components/journal-form";

export default function JournalPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · private journal</p>
        <h1 id="page-title">Journal</h1>
        <p className="lede">
          A private place for reflections, small wins, and honest hard days.
          Only you can see these entries — they are never public by default.
        </p>
      </section>

      <JournalForm />

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private on this device — for now</h2>
        <p>
          In this version entries are saved only in this browser on this
          device. They are not synced to your account, shared, analyzed by
          AI, or awarded points yet. Private cloud sync (account-owned,
          row-level security) is a later approved increment. Deleting an
          entry above, or clearing this site&apos;s browser data, removes it
          from this device.
        </p>
      </section>
    </>
  );
}
