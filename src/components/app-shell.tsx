import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LotusNav } from "@/components/lotus-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { TimeOfDayBackground } from "@/components/time-of-day-background";
import { HeaderGreeting, NotificationsButton } from "@/components/header-greeting";
import { Avatar } from "@/components/ui";
import { createSupabasePointsRepository } from "@/lib/points/supabase-points-repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getVerifiedUser } from "@/lib/supabase/verified-user";

/**
 * Real points balance pill (server-derived from the ledger).
 * Signed-out / unconfigured states link honestly to sign-in —
 * no invented balance is ever displayed.
 */
async function PointsPill() {
  const signInLink = (
    <Link className="points-pill" href="/auth/login">
      ⭐ Sign in to earn
    </Link>
  );
  if (!isSupabaseConfigured()) return signInLink;
  const user = await getVerifiedUser().catch(() => null);
  if (!user) return signInLink;
  const supabase = await createSupabaseServerClient().catch(() => null);
  if (!supabase) {
    return (
      <span className="points-pill" role="status">
        ⭐ …
      </span>
    );
  }
  let balance: number | null = null;
  try {
    balance = await createSupabasePointsRepository(supabase).getBalanceOwn(user.id);
  } catch {
    balance = null;
  }
  if (balance === null) {
    return (
      <span className="points-pill" role="status">
        ⭐ …
      </span>
    );
  }
  return (
    <Link
      className="points-pill"
      href="/lotus/rewards"
      aria-label={`Your points balance: ${balance}`}
    >
      ⭐ {balance}
    </Link>
  );
}

/** Sidebar with real profile label + points balance when signed in. */
async function SidebarNavLoader() {
  let pointsBalance: number | null = null;
  let userLabel: string | null = null;
  const user = await getVerifiedUser().catch(() => null);
  if (user) {
    userLabel = user.email;
    try {
      const supabase = await createSupabaseServerClient();
      pointsBalance = await createSupabasePointsRepository(supabase).getBalanceOwn(
        user.id,
      );
    } catch {
      pointsBalance = null;
    }
  }
  return <LotusNav pointsBalance={pointsBalance} userLabel={userLabel} />;
}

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
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny local brand logo; next/image optimization is unnecessary here */}
            <img src="/icons/icon-192.png" alt="" className="brand-logo" />
          </span>
          <span className="brand-name">Lotus</span>
        </Link>
        <HeaderGreeting />
        <div className="header-actions">
          <Suspense
            fallback={
              <span className="points-pill" aria-hidden="true">
                ⭐ …
              </span>
            }
          >
            <PointsPill />
          </Suspense>
          <NotificationsButton />
          <nav className="account-links" aria-label="Account">
            <Link className="account-link" href="/auth/login">
              Sign in
            </Link>
            <Link className="account-link account-link--primary" href="/auth/signup">
              Create account
            </Link>
            <Avatar label="Open profile settings" />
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
        <Suspense
          fallback={
            <nav className="lotus-nav" aria-label="Lotus sections">
              <p className="motion-note" role="status">
                Loading navigation…
              </p>
            </nav>
          }
        >
          <SidebarNavLoader />
        </Suspense>
        <main className="app-main" id="main-content" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
