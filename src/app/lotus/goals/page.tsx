import { GoalsManager } from "@/components/goals-manager";

export default function GoalsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 3 · goals &amp; tasks</p>
        <h1 id="page-title">Goals</h1>
        <p className="lede">
          Big dreams, broken into kind small steps — milestones to reach and
          tasks to tick, at your pace. No pressure, no falling behind: every
          tick is proof you showed up.
        </p>
      </section>

      <GoalsManager />

      <section className="empty-state" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private on this device — for now</h2>
        <p>
          Goals, milestones, and tasks are saved only in this browser on
          this device in this version. They are not synced, shared, or
          awarded points yet — cloud persistence with owner-only security
          is a later increment, like the other Lotus features. Deleting a
          goal above removes it (and its tasks) from this device.
        </p>
      </section>
    </>
  );
}
