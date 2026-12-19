import Link from "next/link";
import { PreviewHero } from "@/components/snowflake-preview";

const PLANNED_CHALLENGES = [
  { icon: "🌱", name: "One kind step a day", note: "A week of tiny, doable kindness — joined by showing up, not competing" },
  { icon: "✎", name: "Seven-line journal week", note: "Short daily entries; catching up late is always fine" },
  { icon: "🎨", name: "Tiny art weekdays", note: "Five-minute sketches, shared only if you wish" },
] as const;

export default function SnowflakeChallengesPage() {
  return (
    <>
      <PreviewHero
        icon="🏁"
        title="Challenges"
        lede="Community challenges without the pressure: gentle themes, flexible pacing, and zero streak-shame. These are planned challenge concepts — there is nothing to join yet, and joining will never be public by default."
      />
      <section className="panel snowflake-panel" aria-labelledby="challenges-planned-heading">
        <h2 id="challenges-planned-heading">Planned challenges (coming soon)</h2>
        <div className="support-grid">
          {PLANNED_CHALLENGES.map((challenge) => (
            <article className="empty-state" key={challenge.name}>
              <p className="home-card-icon" aria-hidden="true">{challenge.icon}</p>
              <h3>{challenge.name}</h3>
              <p className="motion-note">{challenge.note}</p>
              <span className="status-chip">Coming soon</span>
            </article>
          ))}
        </div>
        <ul className="checkin-history">
          <li>Missing a day never ends a challenge — you simply continue</li>
          <li>No public leaderboards and no ranking people against each other</li>
          <li>Private progress stays private; sharing is per-update and opt-in</li>
        </ul>
      </section>
      <section className="empty-state" aria-labelledby="challenges-today-heading">
        <h2 id="challenges-today-heading">Your own gentle goals today</h2>
        <p>
          Personal, pressure-free goals already work in{" "}
          <Link href="/lotus/goals">Goals &amp; Tasks</Link> and{" "}
          <Link href="/lotus/habits">Habits</Link> — community versions
          will grow from those, later.
        </p>
      </section>
    </>
  );
}
