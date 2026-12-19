"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LOTUS_SECTIONS,
  SNOWFLAKE_SECTION,
  type LotusSection,
} from "@/lib/navigation";
import { Avatar } from "@/components/ui";

function isCurrent(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/lotus") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

type LotusNavProps = {
  pointsBalance?: number | null;
  userLabel?: string | null;
};

type Sheet = "more" | "add" | null;

const QUICK_ADD_LINKS: readonly LotusSection[] = [
  {
    href: "/lotus/check-in",
    label: "Today's check-in",
    icon: "🪷",
    description: "Save today's mood and energy.",
  },
  {
    href: "/lotus/journal",
    label: "New journal entry",
    icon: "✎",
    description: "Write today's page.",
  },
  {
    href: "/lotus/habits",
    label: "Tick a habit",
    icon: "✓",
    description: "Mark today's habits done.",
  },
  {
    href: "/lotus/pet",
    label: "Visit your pet",
    icon: "🐾",
    description: "Interact or feed your companion.",
  },
  {
    href: "/lotus/rewards",
    label: "View rewards",
    icon: "⭐",
    description: "Points, badges, and accessories.",
  },
];

function sectionByHref(href: string): LotusSection {
  const found =
    LOTUS_SECTIONS.find((section) => section.href === href) ?? LOTUS_SECTIONS[0];
  return found;
}

/**
 * Milestone 2 shell navigation.
 * Desktop: persistent sidebar (brand, Lotus/Snowflake switcher, all
 * sections, profile + points + collapse at the bottom).
 * Mobile: compact bottom bar (Home, Journal, quick-add, Habits,
 * More sheet) — the desktop sidebar is never squeezed into mobile.
 * Every link opens a real route (Goals/Wellness/Rhythm/Budget are
 * real since Milestones 5–6); Snowflake opens its preview space (M8).
 */
export function LotusNav({ pointsBalance = null, userLabel = null }: LotusNavProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);

  useEffect(() => {
    document.body.dataset.navCollapsed = collapsed ? "true" : "false";
    return () => {
      delete document.body.dataset.navCollapsed;
    };
  }, [collapsed]);

  const isSnowflake = pathname?.startsWith("/snowflake") ?? false;
  const home = sectionByHref("/lotus");
  const journal = sectionByHref("/lotus/journal");
  const habits = sectionByHref("/lotus/habits");

  function renderSectionLink(section: LotusSection) {
    const current = isCurrent(pathname, section.href);
    return (
      <li key={section.href}>
        <Link href={section.href} aria-current={current ? "page" : undefined}>
          <span className="nav-icon" aria-hidden="true">
            {section.icon}
          </span>
          <span className="nav-label">{section.label}</span>
        </Link>
      </li>
    );
  }

  function closeSheet() {
    setSheet(null);
  }

  return (
    <>
      {/* ---------- Desktop sidebar ---------- */}
      <nav
        className={`lotus-nav${collapsed ? " lotus-nav--collapsed" : ""}`}
        aria-label="Lotus sections"
      >
        <Link className="nav-brand" href="/lotus">
          <span className="brand-mark" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny local brand logo */}
            <img src="/icons/icon-192.png" alt="" className="brand-logo" />
          </span>
          <span className="nav-brand-text">
            <span className="nav-brand-name">Lotus</span>
            <span className="nav-brand-tag">Heal. Grow. Connect.</span>
          </span>
        </Link>

        <div className="space-switcher" role="group" aria-label="Space">
          {isSnowflake ? (
            <Link href="/lotus">Lotus</Link>
          ) : (
            <span className="space-switcher-active" aria-current="true">
              Lotus
            </span>
          )}
          {isSnowflake ? (
            <span className="space-switcher-active" aria-current="true">
              Snowflake
            </span>
          ) : (
            <Link href={SNOWFLAKE_SECTION.href}>Snowflake</Link>
          )}
        </div>

        <ul className="nav-menu">{LOTUS_SECTIONS.map(renderSectionLink)}</ul>

        <div className="nav-bottom">
          <div className="nav-profile">
            <Avatar
              label="Open profile settings"
              initial={userLabel ? userLabel.charAt(0).toUpperCase() : undefined}
            />
            <div className="nav-profile-text">
              <p className="nav-profile-name">{userLabel ?? "Guest profile"}</p>
              <Link href="/lotus/settings">Profile &amp; settings</Link>
            </div>
          </div>
          <Link className="nav-points" href="/lotus/rewards">
            <span aria-hidden="true">⭐</span>
            <span className="nav-label">
              {pointsBalance !== null
                ? `${pointsBalance} points`
                : "Sign in to earn points"}
            </span>
          </Link>
          <button
            type="button"
            className="nav-collapse"
            aria-pressed={collapsed}
            onClick={() => setCollapsed((value) => !value)}
          >
            <span aria-hidden="true">{collapsed ? "»" : "«"}</span>
            <span className="nav-label">
              {collapsed ? "Expand" : "Collapse"}
            </span>
          </button>
        </div>
      </nav>

      {/* ---------- Mobile bottom navigation ---------- */}
      <nav className="lotus-mobile-nav" aria-label="Lotus sections">
        {sheet !== null ? (
          <div className="mobile-sheet" role="dialog" aria-label={sheet === "more" ? "More destinations" : "Quick add"}>
            <div className="mobile-sheet-head">
              <h2>{sheet === "more" ? "More in Lotus" : "Quick add"}</h2>
              <button type="button" aria-label="Close menu" onClick={closeSheet}>
                ✕
              </button>
            </div>
            <ul className="mobile-sheet-list">
              {(sheet === "more" ? [...LOTUS_SECTIONS, SNOWFLAKE_SECTION] : QUICK_ADD_LINKS).map(
                (section) => (
                  <li key={section.href}>
                    <Link
                      href={section.href}
                      aria-current={isCurrent(pathname, section.href) ? "page" : undefined}
                      onClick={closeSheet}
                    >
                      <span className="nav-icon" aria-hidden="true">
                        {section.icon}
                      </span>
                      <span>{section.label}</span>
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>
        ) : null}
        <ul className="lotus-mobile-list">
          <li>
            <Link
              href={home.href}
              aria-current={isCurrent(pathname, home.href) ? "page" : undefined}
            >
              <span className="nav-icon" aria-hidden="true">
                {home.icon}
              </span>
              <span>{home.label}</span>
            </Link>
          </li>
          <li>
            <Link
              href={journal.href}
              aria-current={isCurrent(pathname, journal.href) ? "page" : undefined}
            >
              <span className="nav-icon" aria-hidden="true">
                {journal.icon}
              </span>
              <span>{journal.label}</span>
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="quick-add-btn"
              aria-expanded={sheet === "add"}
              aria-label="Quick add"
              onClick={() => setSheet(sheet === "add" ? null : "add")}
            >
              +
            </button>
          </li>
          <li>
            <Link
              href={habits.href}
              aria-current={isCurrent(pathname, habits.href) ? "page" : undefined}
            >
              <span className="nav-icon" aria-hidden="true">
                {habits.icon}
              </span>
              <span>{habits.label}</span>
            </Link>
          </li>
          <li>
            <button
              type="button"
              aria-expanded={sheet === "more"}
              aria-label="More destinations"
              onClick={() => setSheet(sheet === "more" ? null : "more")}
            >
              <span className="nav-icon" aria-hidden="true">
                ☰
              </span>
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
