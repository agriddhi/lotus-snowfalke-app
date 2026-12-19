import {
  MockBars,
  MockLayout,
  PreviewHero,
  SafetyPanel,
} from "@/components/snowflake-preview";

export default function SnowflakeFriendsPage() {
  return (
    <>
      <PreviewHero
        icon="♡"
        title="Friends"
        lede="Friendship on Snowflake will be approval-first and quiet by design — no follower counts, no public friend lists, no pressure to connect. This preview shows the shape only; there are no people to find yet."
      />
      <MockLayout label="Layout preview — requests will need your explicit approval before anyone can appear in your Snowflake. No real people are shown.">
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["34%", "68%", "46%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["28%", "74%", "52%"]} />
        </div>
      </MockLayout>
      <section className="panel snowflake-panel" aria-labelledby="friends-rules-heading">
        <h2 id="friends-rules-heading">How connection will work</h2>
        <ul className="checkin-history">
          <li>Requests arrive only from people you choose to discover — nothing is auto-added</li>
          <li>You approve every connection; declining is private and drama-free</li>
          <li>Block and mute will be available before launch (see safety foundations below)</li>
          <li>Your Lotus activity never announces itself to friends automatically</li>
        </ul>
      </section>
      <SafetyPanel headingId="friends-safety-heading" />
    </>
  );
}
