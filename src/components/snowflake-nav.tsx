"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SNOWFLAKE_SECTIONS } from "@/lib/snowflake";

/**
 * Snowflake tab bar (Milestone 8). Sits inside the shared app shell
 * (same account, profile, and theme system as Lotus) with its own
 * icy personality via .snowflake-space CSS. Every tab opens a real
 * preview route; none of them are live social features yet.
 */
export function SnowflakeNav() {
  const pathname = usePathname();
  return (
    <nav className="snowflake-tabs" aria-label="Snowflake sections">
      <ul>
        {SNOWFLAKE_SECTIONS.map((section) => {
          const current =
            section.href === "/snowflake"
              ? pathname === "/snowflake"
              : pathname === section.href ||
                pathname?.startsWith(`${section.href}/`);
          return (
            <li key={section.href}>
              <Link
                href={section.href}
                aria-current={current ? "page" : undefined}
                className={current ? "snowflake-tab snowflake-tab--active" : "snowflake-tab"}
              >
                <span aria-hidden="true">{section.icon}</span> {section.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
