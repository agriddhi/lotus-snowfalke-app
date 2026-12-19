import Link from "next/link";
import { PreviewHero } from "@/components/snowflake-preview";
import { SAFETY_FOUNDATIONS } from "@/lib/snowflake";

/**
 * Community guidelines — DRAFT preview (Milestone 8). Real text,
 * honestly labelled: Snowflake social features are not live, so
 * these rules currently govern previews only and may change before
 * launch. The full, binding version will be published with the
 * public launch alongside the safety foundations below.
 */
export default function SnowflakeGuidelinesPage() {
  return (
    <>
      <PreviewHero
        icon="📜"
        title="Community guidelines — draft preview"
        lede="The kindness rules Snowflake will run on, published early so you can see the commitments before anything opens. This draft governs preview behaviour today and will be finalized with the safety foundations before any public launch."
      />

      <section className="panel snowflake-panel" aria-labelledby="guidelines-rules-heading">
        <h2 id="guidelines-rules-heading">Our rules in plain words</h2>
        <ol className="snowflake-safety-list">
          <li>
            <strong>Be kind first.</strong> Disagree with ideas, never pile
            onto people. No harassment, hate, or targeted cruelty.
          </li>
          <li>
            <strong>Privacy is sacred.</strong> Never post someone
            else&apos;s private information, photos, or messages without
            clear permission. Your private Lotus life stays private.
          </li>
          <li>
            <strong>Consent for contact.</strong> Reach out only where
            people have chosen to be reachable. A declined request is a
            complete sentence.
          </li>
          <li>
            <strong>No spam or scams.</strong> No crypto pitches, no
            impersonation, no engagement bait, no copy-paste floods.
          </li>
          <li>
            <strong>Keep it age-appropriate.</strong> Snowflake will carry
            age safeguards and age-gated spaces; content must suit the
            space it is in.
          </li>
          <li>
            <strong>Vent about situations, not people.</strong> The rant
            corner is for feelings — harassment dressed as a rant is still
            harassment.
          </li>
          <li>
            <strong>Credit creators.</strong> Share art, writing, and
            photos only with permission, and credit the maker.
          </li>
          <li>
            <strong>Use the tools.</strong> Report, block, and mute exist
            so nobody has to endure a bad interaction to be heard.
          </li>
        </ol>
      </section>

      <section className="panel snowflake-panel" aria-labelledby="guidelines-safety-heading">
        <h2 id="guidelines-safety-heading">Required before public launch</h2>
        <p>
          These safeguards must be implemented and reviewed before any
          public social feature opens — they are commitments, not current
          features:
        </p>
        <ul className="checkin-history">
          {SAFETY_FOUNDATIONS.map((item) => (
            <li key={item.id}>
              <strong>{item.label}</strong> — {item.detail}{" "}
              <span className="status-chip">Planned · pre-launch</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="empty-state" aria-labelledby="guidelines-legal-heading">
        <h2 id="guidelines-legal-heading">The legal bits</h2>
        <p>
          These draft guidelines sit alongside our{" "}
          <Link href="/terms">Terms</Link> and{" "}
          <Link href="/privacy">Privacy Policy</Link>. Enforcement
          (warnings, removals, suspensions, appeals) will be documented in
          the final guidelines at launch, with human review behind every
          serious decision.
        </p>
      </section>
    </>
  );
}
