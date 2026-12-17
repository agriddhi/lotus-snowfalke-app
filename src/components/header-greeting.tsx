"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LOTUS_SECTIONS } from "@/lib/navigation";
import {
  ONBOARDING_STORAGE_KEY,
  parseOnboardingPrefs,
} from "@/lib/onboarding";

function titleForPath(pathname: string | null): string {
  if (!pathname) return "Home";
  if (pathname.startsWith("/snowflake")) return "Snowflake";
  if (pathname.startsWith("/auth/login")) return "Sign in";
  if (pathname.startsWith("/auth/signup")) return "Create account";
  const match = [...LOTUS_SECTIONS]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (section) =>
        pathname === section.href || pathname.startsWith(`${section.href}/`),
    );
  return match?.label ?? "Lotus";
}

function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Global header greeting + date + breadcrumb (client-clock based). */
export function HeaderGreeting() {
  const pathname = usePathname();
  const [nowLabel, setNowLabel] = useState<{ greeting: string; date: string }>({
    greeting: "Welcome",
    date: "",
  });
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        setDisplayName(
          parseOnboardingPrefs(window.localStorage.getItem(ONBOARDING_STORAGE_KEY))
            .displayName,
        );
      } catch {
        setDisplayName("");
      }
      const now = new Date();
      setNowLabel({
        greeting: greetingForHour(now.getHours()),
        date: now.toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const title = titleForPath(pathname);
  const space = pathname?.startsWith("/snowflake") ? "Snowflake" : "Lotus";

  return (
    <div className="header-greeting">
      <p className="header-greeting-title">
        {nowLabel.greeting}
        {displayName ? `, ${displayName}` : ""} <span aria-hidden="true">♡</span>
      </p>
      <p className="header-crumb">
        {space}
        {title !== "Home" ? (
          <>
            {" / "}
            <strong>{title}</strong>
          </>
        ) : null}
        {nowLabel.date ? <> · {nowLabel.date}</> : null}
      </p>
    </div>
  );
}

/**
 * Notifications menu — honest empty state with real links (no fake
 * notification count or dead button). Real notification delivery
 * (points/badges events) is a later server increment.
 */
export function NotificationsButton() {
  return (
    <details className="notifications-menu">
      <summary className="notifications-summary" aria-label="Notifications">
        <span aria-hidden="true">🔔</span>
      </summary>
      <div className="notifications-panel panel">
        <h3>Notifications</h3>
        <p className="motion-note">
          No notifications yet. Points earned, badges unlocked, and
          accessory purchases will appear here in a later release — for
          now, your Rewards page always shows the latest.
        </p>
        <ul className="notifications-links">
          <li>
            <Link
              href="/lotus/rewards"
              onClick={(event) =>
                event.currentTarget.closest("details")?.removeAttribute("open")
              }
            >
              ⭐ View points &amp; badges
            </Link>
          </li>
          <li>
            <Link
              href="/lotus/pet"
              onClick={(event) =>
                event.currentTarget.closest("details")?.removeAttribute("open")
              }
            >
              🐾 Visit your pet
            </Link>
          </li>
        </ul>
      </div>
    </details>
  );
}
