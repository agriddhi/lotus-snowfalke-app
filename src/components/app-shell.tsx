import Link from "next/link";
import type { ReactNode } from "react";
import { LotusNav } from "@/components/lotus-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { TimeOfDayBackground } from "@/components/time-of-day-background";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <TimeOfDayBackground />

      <header className="app-header">
        <Link className="brand" href="/lotus">
          <span className="brand-mark" aria-hidden="true">
            L
          </span>
          <span>Lotus</span>
        </Link>
        <div className="header-actions">
          <nav className="account-links" aria-label="Account">
            <Link className="account-link" href="/auth/login">
              Sign in
            </Link>
            <Link className="account-link account-link--primary" href="/auth/signup">
              Create account
            </Link>
          </nav>
          <details className="appearance-menu">
            <summary>Appearance</summary>
            <div className="appearance-popover">
              <ThemeToggle />
            </div>
          </details>
        </div>
      </header>

      <div className="app-frame">
        <LotusNav />
        <main className="app-main" id="main-content" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
