import {
  MockBars,
  MockLayout,
  PreviewHero,
  SafetyPanel,
} from "@/components/snowflake-preview";

export default function SnowflakeRantCornerPage() {
  return (
    <>
      <PreviewHero
        icon="💬"
        title="Rant corner"
        lede="Some days need a vent. The rant corner will be a pressure-valve space — honest feelings welcome, harassment and pile-ons not. It is a preview today: nothing can be posted, and no rants exist here yet."
      />
      <MockLayout label="Layout preview — vent posts will carry a gentle content note and auto-expire from feeds. These bars are not real posts.">
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["40%", "92%", "74%", "50%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["33%", "85%", "57%"]} />
        </div>
      </MockLayout>
      <section className="panel snowflake-panel" aria-labelledby="rant-rules-heading">
        <h2 id="rant-rules-heading">Vent here, kindly there</h2>
        <ul className="checkin-history">
          <li>Rant about situations and feelings — never targeted harassment of a person</li>
          <li>Replies default to supportive listening; debate-pit replies are not the point</li>
          <li>Report, block, and mute will work everywhere in Snowflake (pre-launch foundations)</li>
          <li>If you&apos;re having a really hard time, please reach out to someone you trust or a support line in your country — a corner on the internet is company, not care</li>
        </ul>
      </section>
      <SafetyPanel headingId="rant-safety-heading" />
    </>
  );
}
