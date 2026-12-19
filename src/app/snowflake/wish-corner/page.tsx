import {
  MockBars,
  MockLayout,
  PreviewHero,
  SafetyPanel,
} from "@/components/snowflake-preview";

export default function SnowflakeWishCornerPage() {
  return (
    <>
      <PreviewHero
        icon="✨"
        title="Wish corner"
        lede="A soft-lit corner for hopes, small dreams, and things you're looking forward to — shared only if you choose, cheered on gently, never judged. Preview only: no wishes have been posted."
      />
      <MockLayout label="Layout preview — wishes will appear as little lanterns you can send kindness to. These shapes are not real wishes.">
        <div className="snowflake-mock-post">
          <span aria-hidden="true">✨</span>
          <MockBars widths={["42%", "90%", "66%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span aria-hidden="true">🌠</span>
          <MockBars widths={["38%", "84%", "58%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span aria-hidden="true">💫</span>
          <MockBars widths={["46%", "88%", "62%"]} />
        </div>
      </MockLayout>
      <section className="panel snowflake-panel" aria-labelledby="wish-rules-heading">
        <h2 id="wish-rules-heading">How the wish corner will feel</h2>
        <ul className="checkin-history">
          <li>Big dreams and tiny wishes welcome equally — no wish is too small</li>
          <li>Reactions are kind-only (sparkles, not scores) — no downvotes, ever</li>
          <li>Anonymous wishing will be an option, with moderation behind it</li>
          <li>Wishes never expire into guilt: an old wish is just a wish that was made</li>
        </ul>
      </section>
      <SafetyPanel headingId="wish-safety-heading" />
    </>
  );
}
