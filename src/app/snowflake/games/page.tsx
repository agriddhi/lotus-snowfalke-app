import Link from "next/link";
import { PreviewHero } from "@/components/snowflake-preview";

const PLANNED_GAMES = [
  { icon: "❄", name: "Snowflake catching", note: "A calm little reaction game" },
  { icon: "🪷", name: "Lotus pond", note: "Match falling petals, gently timed" },
  { icon: "🐾", name: "Pet parade", note: "Dress-up mini scenes with your sanctuary cat" },
  { icon: "🧩", name: "Cozy puzzles", note: "No timers, no leaderboards — just fitting pieces" },
] as const;

export default function SnowflakeGamesPage() {
  return (
    <>
      <PreviewHero
        icon="🎲"
        title="Mini games"
        lede="Short, gentle games for a spare minute — no leaderboards, no lives to lose, no pay-to-win. The games below are planned concepts; none of them is playable yet, so there is nothing to tap, win, or lose here today."
      />
      <section className="panel snowflake-panel" aria-labelledby="games-planned-heading">
        <h2 id="games-planned-heading">Planned games (coming soon)</h2>
        <div className="support-grid">
          {PLANNED_GAMES.map((game) => (
            <article className="empty-state" key={game.name}>
              <p className="home-card-icon" aria-hidden="true">{game.icon}</p>
              <h3>{game.name}</h3>
              <p className="motion-note">{game.note}</p>
              <span className="status-chip">Coming soon</span>
            </article>
          ))}
        </div>
        <p className="motion-note">
          Future games will respect reduced-motion settings, carry no
          purchases or gambling mechanics, and never punish you for
          stopping mid-game.
        </p>
      </section>
      <section className="empty-state" aria-labelledby="games-today-heading">
        <h2 id="games-today-heading">Playful today, in Lotus</h2>
        <p>
          Your pet already walks, jumps, and naps in the{" "}
          <Link href="/lotus/pet">Pet Sanctuary</Link> — animations you
          can trigger any time. Mini games will arrive there and here
          together, later.
        </p>
      </section>
    </>
  );
}
