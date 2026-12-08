import { ThemeToggle } from "@/components/theme-toggle";

export default function SettingsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 1</p>
        <h1 id="page-title">Settings</h1>
        <p className="lede">
          Appearance preferences are stored locally in this browser. Other
          account, privacy, and module settings are not implemented.
        </p>
      </section>

      <section className="panel" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading">Appearance</h2>
        <ThemeToggle />
      </section>

      <section className="empty-state" aria-labelledby="pending-heading">
        <h2 id="pending-heading">Account + privacy</h2>
        <p>
          Authentication, profile, consent, reminders, export, deletion, data
          retention, and module controls require separate approved milestones.
        </p>
      </section>
    </>
  );
}
