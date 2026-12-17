import Link from "next/link";

const HOME_CARDS = [
  {
    href: "/lotus/check-in",
    icon: "🪷",
    title: "Daily Check-in",
    description:
      "Mood, energy, and one kind next step — works now on this device, and syncs privately to your account when signed in.",
    status: "On this device",
  },
  {
    href: "/lotus/journal",
    icon: "✎",
    title: "Journal",
    description:
      "A private place for reflections and small wins — works now on this device, and syncs privately to your account when signed in. Never public by default.",
    status: "On this device",
  },
  {
    href: "/lotus/habits",
    icon: "✓",
    title: "Habits",
    description:
      "Gentle daily ticks without streak pressure — works now on this device, and syncs privately to your account when signed in. Missed days are never punished here.",
    status: "On this device",
  },
  {
    href: "/lotus/pet",
    icon: "🐾",
    title: "Pet Companion",
    description:
      "Name your gentle cat companion, interact and feed — works now on this device, and syncs privately to your account when signed in. Never a guilt trip.",
    status: "On this device",
  },
  {
    href: "/lotus/progress",
    icon: "📈",
    title: "Progress",
    description:
      "A gentle last-7-days summary across check-in, habits, journal, and pet — works now from this device. No scores or rankings.",
    status: "On this device",
  },
] as const;

export default function LotusHomePage() {
  return (
    <>
      <section className="hero-panel" aria-labelledby="page-title">
        <p className="eyebrow">Phase 2 · local + offline foundations</p>
        <h1 id="page-title">Welcome to Lotus</h1>
        <p className="lede">
          Heal. Grow. Connect. A calm, mobile-first home for personal progress —
          this build verifies accounts, profiles, themes, and responsive layout.
          Personal features arrive in the approved Phase 3 steps below.
        </p>
        <p className="home-actions">
          <Link className="account-link account-link--primary" href="/auth/signup">
            Create account
          </Link>
          <Link className="account-link" href="/auth/login">
            Sign in
          </Link>
          <Link className="account-link" href="/lotus/check-in">
            Today&apos;s check-in →
          </Link>
        </p>
      </section>

      <div className="home-columns">
        <div className="home-column">
          <nav className="support-grid" aria-label="Lotus sections">
            {HOME_CARDS.map((card) => (
              <Link className="card-link home-card" href={card.href} key={card.href}>
                <span className="home-card-icon" aria-hidden="true">
                  {card.icon}
                </span>
                <strong>{card.title}</strong>
                <span>{card.description}</span>
                <span className="status-chip status-chip--available">
                  {card.status}
                </span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="home-column">
          <section className="panel affirmation-card" aria-labelledby="affirmation-heading">
            <h2 id="affirmation-heading" className="eyebrow">
              Daily Affirmation
            </h2>
            <p className="affirmation-text">You are enough, just as you are ♡</p>
            <p className="motion-note">
              A gentle thought for today. A personal affirmations library comes
              with the Phase 3 Lotus features.
            </p>
          </section>

          <Link className="card-link home-card" href="/lotus/settings">
            <span className="home-card-icon" aria-hidden="true">
              ⚙
            </span>
            <strong>Settings</strong>
            <span>Appearance, themes, effects, and local preferences.</span>
            <span className="status-chip status-chip--available">Available now</span>
          </Link>
        </div>
      </div>
    </>
  );
}
