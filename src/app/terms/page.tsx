import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <main className="legal-page">
      <section className="panel">
        <p className="eyebrow">Draft · pending legal review</p>
        <h1>Terms of Use</h1>
        <p className="motion-note">Last updated: 17 December 2026 (draft summary)</p>
        <p>
          Lotus is a personal self-development companion: daily check-ins,
          private journaling, habits, a pet companion, and gentle progress
          tracking. It is intended for ages 15 and over, subject to legal
          review before public launch. If you are under 18, please use
          Lotus with a parent or guardian&apos;s awareness.
        </p>
        <h2>What Lotus is — and is not</h2>
        <ul>
          <li>Lotus supports reflection and habit-building. It is not medical care, therapy, diagnosis, or financial advice.</li>
          <li>Productivity and wellness features are optional tools you control; nothing requires sharing health or financial information.</li>
          <li>Points and badges are internal rewards only — never bought with real money, never withdrawable, never cash.</li>
        </ul>
        <h2>Your account</h2>
        <ul>
          <li>Keep your password private; passwords are handled by Supabase Auth and never stored by this app.</li>
          <li>Your username must be unique and respectful. We may remove accounts that misuse the service.</li>
          <li>You may export your data (Settings → Download my data) and, when configured, delete your account permanently.</li>
        </ul>
        <h2>Content you create</h2>
        <p>
          Your journal entries, check-ins, habits, and pet data are private
          by default and are never posted publicly by Lotus. You are
          responsible for what you write; please don&apos;t record other
          people&apos;s private information.
        </p>
        <p>
          See also the <Link href="/privacy">Privacy Policy</Link>. This is a
          plain-language draft summary pending qualified legal review before
          any public launch — it is not legal advice.
        </p>
        <p>
          <Link href="/lotus">← Back to Lotus</Link>
        </p>
      </section>
    </main>
  );
}
