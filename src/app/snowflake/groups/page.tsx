import {
  MockBars,
  MockLayout,
  PreviewHero,
  SafetyPanel,
} from "@/components/snowflake-preview";

export default function SnowflakeGroupsPage() {
  return (
    <>
      <PreviewHero
        icon="🔒"
        title="Private groups"
        lede="Invite-only small groups — for a book club, a study circle, or friends who want a quiet room of their own. Private groups will be member-list-hidden and never discoverable by search. Preview only: no groups exist yet."
      />
      <MockLayout label="Layout preview — a private group's room, visible only to its members. This skeleton is not a real group.">
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["36%", "86%", "58%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["30%", "72%", "48%"]} />
        </div>
      </MockLayout>
      <section className="panel snowflake-panel" aria-labelledby="groups-privacy-heading">
        <h2 id="groups-privacy-heading">Private means private</h2>
        <ul className="checkin-history">
          <li>Membership is by invitation only — joining never happens by accident</li>
          <li>Group content is visible to members only, enforced by database policies</li>
          <li>Leaving a group is instant and silent; taking your content with you is always allowed</li>
          <li>Group owners get moderation tools, and members get report/block/mute (pre-launch foundations)</li>
        </ul>
      </section>
      <SafetyPanel headingId="groups-safety-heading" />
    </>
  );
}
