import Link from "next/link";
import { LOTUS_SUPPORT_LINKS } from "@/lib/navigation";

export default function LotusHomePage() {
  return (
    <>
      <section className="hero-panel" aria-labelledby="page-title">
        <p className="eyebrow">Phase 1 · app foundation</p>
        <h1 id="page-title">Lotus</h1>
        <p className="lede">
          A calm, mobile-first home for personal progress. This shell verifies
          navigation, themes, accessible states, and responsive layout; no
          check-in, journal, habit, reward, or pet data is connected.
        </p>
      </section>

      <section className="empty-state" aria-labelledby="next-heading">
        <h2 id="next-heading">Ready for approved feature work</h2>
        <p>
          Choose a section to see its honest unimplemented state. Phase 1 does
          not add placeholder buttons, fake progress, or production claims.
        </p>
      </section>

      <nav className="support-grid" aria-label="More Lotus sections">
        {LOTUS_SUPPORT_LINKS.map((section) => (
          <Link className="card-link" href={section.href} key={section.href}>
            <strong>{section.label}</strong>
            <span>Not implemented</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
