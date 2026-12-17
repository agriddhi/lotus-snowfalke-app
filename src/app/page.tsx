import Link from "next/link";
import { TimeOfDayBackground } from "@/components/time-of-day-background";

/**
 * Welcome screen (Milestone 3). Full-screen themed entry point:
 * owner logo, tagline, Get Started / Log In, and an honest
 * no-account-needed path into Lotus. No social-login buttons —
 * no external providers are configured.
 */
export default function Home() {
  return (
    <main className="welcome-screen">
      <TimeOfDayBackground />
      <section className="welcome-card" aria-labelledby="welcome-title">
        {/* eslint-disable-next-line @next/next/no-img-element -- local brand logo */}
        <img
          src="/icons/icon-512.png"
          alt=""
          className="welcome-logo"
          width={112}
          height={112}
        />
        <h1 id="welcome-title" className="welcome-title">
          Lotus
        </h1>
        <p className="welcome-tag">Heal. Grow. Connect. ♡</p>
        <p className="welcome-copy">
          A calm space for daily check-ins, journaling, gentle habits, your
          pet, and small steady progress — private on this device first,
          synced to your account only when you sign in.
        </p>
        <div className="welcome-actions">
          <Link className="account-link account-link--primary welcome-cta" href="/auth/signup">
            Get Started ✦
          </Link>
          <Link className="account-link welcome-cta" href="/auth/login">
            Log In
          </Link>
        </div>
        <p className="motion-note welcome-footnote">
          No account needed to explore —{" "}
          <Link href="/lotus">Enter Lotus →</Link>
        </p>
        <p className="motion-note welcome-footnote">
          Two themes (Pixel Kawaii + Minimalist) live in Appearance.
          Your journal, health, and budget details stay private by default.
        </p>
      </section>
    </main>
  );
}
