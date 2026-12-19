import Link from "next/link";
import { Suspense } from "react";
import { PreviewHero, PreviewNotice } from "@/components/snowflake-preview";
import { BADGES } from "@/lib/points/badges";
import { getVerifiedUser } from "@/lib/supabase/verified-user";
import { validateUsername } from "@/lib/accounts/username";

/**
 * Snowflake profile preview (Milestone 8). Shows the signed-in
 * user's own shared-account identity shell only. There is no public
 * profile today: nothing here is visible to anyone else, and no
 * control claims otherwise.
 */
async function SnowflakeProfileContent() {
  const user = await getVerifiedUser().catch(() => null);
  const username =
    user?.metadataUsername && validateUsername(user.metadataUsername).ok
      ? user.metadataUsername
      : null;
  const displayName = username ?? user?.email ?? "Guest";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <>
      <PreviewHero
        icon="◯"
        title="Your profile"
        lede="One account across Lotus and Snowflake. This preview shows your own profile shell — the public view that other people would eventually see is not active yet, and your private Lotus data never appears here by default."
      />

      <section className="panel snowflake-panel" aria-labelledby="profile-shell-heading">
        <h2 id="profile-shell-heading">Profile shell (private preview)</h2>
        <div className="snowflake-profile-card">
          <span className="snowflake-profile-avatar" aria-hidden="true">
            {initial}
          </span>
          <div>
            <h3>{displayName}</h3>
            <p className="motion-note">
              {user
                ? "Signed in on this shared account. Public visibility: not active — only you can see this preview."
                : "You're signed out — this is a guest placeholder, not a real profile."}
            </p>
          </div>
        </div>
        <p>
          {user ? (
            <>
              Manage the real thing in{" "}
              <Link href="/lotus/settings">Profile &amp; settings</Link> —
              your username, appearance, reminders, and data controls live
              there today and will carry over to Snowflake.
            </>
          ) : (
            <>
              <Link href="/auth/login">Sign in</Link> or{" "}
              <Link href="/auth/signup">create an account</Link> to see your
              own identity shell here. Signing in never makes anything
              public by itself.
            </>
          )}
        </p>
        <PreviewNotice />
      </section>

      <section className="panel snowflake-panel" aria-labelledby="profile-future-heading">
        <h2 id="profile-future-heading">What will live here later</h2>
        <ul className="checkin-history">
          <li>Bio and pronouns — only if you choose to share them</li>
          <li>Your pet, showcased by you (never auto-published)</li>
          <li>Badges you have genuinely earned in Lotus</li>
          <li>Posts and creations you choose to share, per-post privacy</li>
        </ul>
        <h3>Badge shelf preview</h3>
        <p className="tag-row" aria-label="Badge catalogue preview">
          {BADGES.map((badge) => (
            <span className="status-chip" key={badge.id}>
              <span aria-hidden="true">{badge.icon} </span>
              {badge.name}
            </span>
          ))}
        </p>
        <p className="motion-note">
          These are the real badge names from Lotus. Whether a badge shows
          on a future public profile will be your choice, per badge.
        </p>
      </section>

      <section className="empty-state" aria-labelledby="profile-privacy-heading">
        <h2 id="profile-privacy-heading">Private by default, always</h2>
        <p>
          Your journal, check-ins, health and rhythm entries, habits, goals,
          and budget are Lotus-private and are <strong>not</strong> copied
          into Snowflake. Future sharing will be explicit, per item, and
          revocable — enforced by database policies, not by hiding buttons.
          See our <Link href="/privacy">privacy policy</Link>.
        </p>
      </section>
    </>
  );
}

export default function SnowflakeProfilePage() {
  return (
    <Suspense
      fallback={
        <section className="panel" aria-labelledby="snowflake-profile-loading-heading">
          <h2 id="snowflake-profile-loading-heading">Your profile</h2>
          <p role="status" aria-live="polite">
            Loading your profile shell…
          </p>
        </section>
      }
    >
      <SnowflakeProfileContent />
    </Suspense>
  );
}
