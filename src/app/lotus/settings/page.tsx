import { LocalDataControls } from "@/components/local-data-controls";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SettingsPage() {
  return (
    <>
      <section className="hero-panel compact" aria-labelledby="page-title">
        <p className="eyebrow">Phase 2 · local</p>
        <h1 id="page-title">Settings</h1>
        <p className="lede">
          Appearance + local preference export/reset work on this device. Other
          account, privacy, and module settings are not implemented.
        </p>
      </section>

      <section className="panel" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading">Appearance</h2>
        <ThemeToggle />
      </section>

      <LocalDataControls />

      <section className="empty-state" aria-labelledby="pending-heading">
        <h2 id="pending-heading">Account + privacy</h2>
        <p>
          Authentication, profile, consent, reminders, account export, account
          deletion, retention, and module controls require separate approved
          milestones. Local preference export/reset above is not account data.
        </p>
      </section>
    </>
  );
}
