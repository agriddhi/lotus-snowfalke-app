import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { LOTUS_SECTIONS } from "@/lib/navigation";

/**
 * Snowflake preview (Milestone 2 shell). Social features are a later
 * phase gated on Lotus MVP approval — this page is an honest preview
 * inside the real shell, with working links back to Lotus. No fake
 * social controls, posts, or placeholder actions.
 */
export default function SnowflakeReservedPage() {
  const lotusLinks = LOTUS_SECTIONS.filter((section) =>
    ["/lotus", "/lotus/journal", "/lotus/pet", "/lotus/rewards"].includes(
      section.href,
    ),
  );

  return (
    <AppShell>
      <section className="hero-panel" aria-labelledby="page-title">
        <p className="eyebrow">Snowflake · coming later</p>
        <h1 id="page-title">Snowflake ❄</h1>
        <p className="lede">
          The social, creative space — profiles, posts, photo sharing,
          private groups, challenges, and make-friends corners — is being
          built after Lotus passes its MVP gate. Nothing here connects to
          other people yet, and no data leaves your device from this page.
        </p>
        <p className="home-actions">
          <Link className="account-link account-link--primary" href="/lotus">
            Back to Lotus →
          </Link>
        </p>
      </section>

      <section className="panel" aria-labelledby="snowflake-next-heading">
        <h2 id="snowflake-next-heading">While Snowflake is built</h2>
        <p>
          Lotus is fully alive today — check in, write, build habits, care
          for your pet, and earn points for accessories:
        </p>
        <nav className="support-grid" aria-label="Available in Lotus today">
          {lotusLinks.map((section) => (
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
    </AppShell>
  );
}
