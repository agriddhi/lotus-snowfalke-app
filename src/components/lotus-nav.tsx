"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOTUS_SECTIONS } from "@/lib/navigation";

function isCurrent(pathname: string, href: string) {
  if (href === "/lotus") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function LotusNav() {
  const pathname = usePathname();

  return (
    <nav className="lotus-nav" aria-label="Lotus sections">
      <ul>
        {LOTUS_SECTIONS.map((section) => {
          const current = isCurrent(pathname, section.href);

          return (
            <li key={section.href}>
              <Link
                href={section.href}
                aria-current={current ? "page" : undefined}
              >
                {section.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
