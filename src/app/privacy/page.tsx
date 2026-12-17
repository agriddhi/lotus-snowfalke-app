import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <section className="panel">
        <p className="eyebrow">Draft · pending legal review</p>
        <h1>Privacy Policy</h1>
        <p className="motion-note">Last updated: 17 December 2026 (draft summary)</p>
        <h2>What we store, and where</h2>
        <ul>
          <li><strong>On this device (browser storage):</strong> theme/effects, reminder preferences, onboarding choices, and — while signed out — your check-ins, journal, habits, and pet.</li>
          <li><strong>In your Supabase account (only when signed in):</strong> email + username profile, synced check-ins, journal entries, habits/completions, pet state, points ledger, badges, and owned accessories.</li>
          <li>Passwords are handled by Supabase Auth; this app never stores them. Precise location is never collected.</li>
        </ul>
        <h2>What we never do</h2>
        <ul>
          <li>No ads, no data selling, no cross-app tracking.</li>
          <li>No AI analysis of your journal or health-related entries.</li>
          <li>Nothing you write is public by default — access is enforced by database row-level security, not just hidden buttons.</li>
        </ul>
        <h2>Your controls</h2>
        <ul>
          <li><strong>Export:</strong> Settings → Download my data (JSON) — device + account data in one file.</li>
          <li><strong>Delete:</strong> delete individual entries anytime; full account deletion (when configured on the deployment) removes your login and every synced record.</li>
          <li><strong>Local copies:</strong> clearing this site&apos;s browser data removes on-device copies but not account-synced records.</li>
        </ul>
        <h2>Processors &amp; drafts</h2>
        <p>
          Hosting/auth/database are provided by Vercel and Supabase under
          their respective terms. This is a plain-language draft summary
          pending qualified legal review before public launch — not legal
          advice. Questions: contact the app owner via the GitHub
          repository (agriddhi/lotus-snowfalke-app).
        </p>
        <p>
          See also the <Link href="/terms">Terms of Use</Link> ·{" "}
          <Link href="/lotus">Back to Lotus</Link>
        </p>
      </section>
    </main>
  );
}
