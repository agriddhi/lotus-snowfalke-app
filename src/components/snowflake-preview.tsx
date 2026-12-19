import Link from "next/link";
import type { ReactNode } from "react";
import { PREVIEW_NOTICE, SAFETY_FOUNDATIONS } from "@/lib/snowflake";

/**
 * Shared building blocks for Snowflake preview screens (Milestone 8).
 * Everything here is presentation for clearly-labelled previews:
 * mock layouts are decorative (aria-hidden) skeletons, never fake
 * people, posts, or working social controls.
 */

export function PreviewNotice() {
  return (
    <p className="snowflake-notice" role="note">
      <span aria-hidden="true">❄ </span>
      {PREVIEW_NOTICE}
    </p>
  );
}

export function SafetyPanel({ headingId }: { headingId: string }) {
  return (
    <section className="panel snowflake-panel" aria-labelledby={headingId}>
      <h2 id={headingId}>Safety first — before anything public</h2>
      <p>
        Snowflake will not open to public social features until these
        foundations are built, tested, and reviewed. They are{" "}
        <strong>planned, not live yet</strong> — the order below is a
        commitment, not a claim:
      </p>
      <ol className="snowflake-safety-list">
        {SAFETY_FOUNDATIONS.map((item) => (
          <li key={item.id}>
            <strong>{item.label}</strong> — {item.detail}{" "}
            <span className="status-chip">Planned · pre-launch</span>
          </li>
        ))}
      </ol>
      <p>
        Read the draft{" "}
        <Link href="/snowflake/guidelines">community guidelines preview</Link>{" "}
        and our <Link href="/privacy">privacy policy</Link>. Your Lotus
        journal, health, rhythm, and budget data is never shared into
        Snowflake by default — private stays private.
      </p>
    </section>
  );
}

/** Decorative layout skeleton — explicitly not real content. */
export function MockLayout({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="panel snowflake-panel" aria-labelledby={undefined}>
      <p className="motion-note">
        <span aria-hidden="true">✦ </span>
        {label}
      </p>
      <div className="snowflake-mock" aria-hidden="true">
        {children}
      </div>
      <p className="sr-only">
        Visual layout preview only. No real people, posts, or messages are
        shown, and nothing here is interactive.
      </p>
    </div>
  );
}

export function MockBars({ widths }: { widths: string[] }) {
  return (
    <div className="snowflake-mock-lines">
      {widths.map((width, index) => (
        <span
          key={index}
          className="snowflake-mock-line"
          style={{ width }}
        />
      ))}
    </div>
  );
}

export function PreviewHero({
  icon,
  title,
  lede,
}: {
  icon: string;
  title: string;
  lede: string;
}) {
  return (
    <section className="hero-panel snowflake-hero" aria-labelledby="page-title">
      <p className="eyebrow">
        <span aria-hidden="true">{icon} </span>Snowflake · preview
      </p>
      <h1 id="page-title">{title}</h1>
      <p className="lede">{lede}</p>
      <PreviewNotice />
    </section>
  );
}
