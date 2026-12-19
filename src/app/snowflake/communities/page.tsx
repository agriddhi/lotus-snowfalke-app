import {
  MockBars,
  MockLayout,
  PreviewHero,
  SafetyPanel,
} from "@/components/snowflake-preview";

const EXAMPLE_TOPICS = [
  { icon: "✎", name: "Journaling circles", note: "Example topic — not a real community yet" },
  { icon: "🌱", name: "Gentle habits", note: "Example topic — not a real community yet" },
  { icon: "🎨", name: "Tiny art club", note: "Example topic — not a real community yet" },
  { icon: "📖", name: "Slow readers", note: "Example topic — not a real community yet" },
] as const;

export default function SnowflakeCommunitiesPage() {
  return (
    <>
      <PreviewHero
        icon="◎"
        title="Communities"
        lede="Topic-based communities for shared interests — small, moderated, and welcoming. The cards below are example topics showing the intended shape; no community exists or accepts members yet."
      />
      <section className="panel snowflake-panel" aria-labelledby="communities-examples-heading">
        <h2 id="communities-examples-heading">Example topics (preview only)</h2>
        <div className="support-grid">
          {EXAMPLE_TOPICS.map((topic) => (
            <article className="empty-state" key={topic.name}>
              <p className="home-card-icon" aria-hidden="true">{topic.icon}</p>
              <h3>{topic.name}</h3>
              <p className="motion-note">{topic.note}</p>
              <span className="status-chip">Coming soon</span>
            </article>
          ))}
        </div>
      </section>
      <MockLayout label="Layout preview — community spaces will show a charter, moderators, and house rules up front. Nothing here is joinable.">
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["40%", "88%", "60%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["36%", "80%", "55%"]} />
        </div>
      </MockLayout>
      <SafetyPanel headingId="communities-safety-heading" />
    </>
  );
}
