import Link from "next/link";
import { Suspense } from "react";
import {
  MockBars,
  MockLayout,
  PreviewHero,
  SafetyPanel,
} from "@/components/snowflake-preview";
import { SNOWFLAKE_SECTIONS } from "@/lib/snowflake";
import { getVerifiedUser } from "@/lib/supabase/verified-user";
import { validateUsername } from "@/lib/accounts/username";

/**
 * Snowflake social home (Milestone 8 preview). The feed below is a
 * decorative layout skeleton — there are no real posts, people, or
 * interactions yet, and the copy says so plainly.
 */
async function SnowflakeHomeContent() {
  const user = await getVerifiedUser().catch(() => null);
  const username =
    user?.metadataUsername && validateUsername(user.metadataUsername).ok
      ? user.metadataUsername
      : null;
  const corners = SNOWFLAKE_SECTIONS.filter((section) =>
    ["/snowflake/wish-corner", "/snowflake/rant-corner", "/snowflake/studio", "/snowflake/games", "/snowflake/challenges"].includes(
      section.href,
    ),
  );

  return (
    <>
      <PreviewHero
        icon="❄"
        title={`Snowflake${username ? ` · hi, ${username}` : ""}`}
        lede="The social and creative half of Lotus + Snowflake — a calm, kind place to share, create, and belong. This foundation shows the shape of things to come; the social features themselves arrive only after their safety foundations are ready."
      />

      <MockLayout label="Feed layout preview — your future feed will gather posts from people and communities you choose. Nothing below is a real post.">
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["38%", "92%", "76%", "52%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["30%", "84%", "64%"]} />
        </div>
        <div className="snowflake-mock-post">
          <span className="snowflake-mock-avatar" />
          <MockBars widths={["44%", "90%", "70%", "40%"]} />
        </div>
      </MockLayout>

      <section className="panel snowflake-panel" aria-labelledby="corners-heading">
        <h2 id="corners-heading">Corners worth wandering</h2>
        <p>Every corner below is a labelled preview today:</p>
        <nav className="support-grid" aria-label="Snowflake preview corners">
          {corners.map((section) => (
            <Link className="card-link" href={section.href} key={section.href}>
              <span className="home-card-icon" aria-hidden="true">
                {section.icon}
              </span>
              <strong>{section.label}</strong>
              <span>{section.description}</span>
            </Link>
          ))}
        </nav>
      </section>

      <SafetyPanel headingId="snowflake-safety-heading" />

      <section className="empty-state" aria-labelledby="snowflake-today-heading">
        <h2 id="snowflake-today-heading">Alive today, in Lotus</h2>
        <p>
          Everything on the Lotus side already works on this same account:{" "}
          <Link href="/lotus/journal">your journal</Link>,{" "}
          <Link href="/lotus/habits">habits</Link>,{" "}
          <Link href="/lotus/pet">your pet sanctuary</Link>, and{" "}
          <Link href="/lotus/rewards">points &amp; rewards</Link>. Snowflake
          will reuse this profile and these privacy protections when it
          opens — it will never silently publish your private Lotus life.
        </p>
      </section>
    </>
  );
}

export default function SnowflakeHomePage() {
  return (
    <Suspense
      fallback={
        <section className="panel" aria-labelledby="snowflake-loading-heading">
          <h2 id="snowflake-loading-heading">Snowflake ❄</h2>
          <p role="status" aria-live="polite">
            Loading Snowflake…
          </p>
        </section>
      }
    >
      <SnowflakeHomeContent />
    </Suspense>
  );
}
