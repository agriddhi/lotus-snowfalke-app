import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { SnowflakeNav } from "@/components/snowflake-nav";

/**
 * Snowflake space layout (Milestone 8). Shares the Lotus app shell —
 * same account, profile, points, and theme system — while the
 * .snowflake-space scope gives Snowflake its own icy personality
 * via CSS only. All child routes are labelled previews.
 */
export default function SnowflakeLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <div className="snowflake-space">
        <SnowflakeNav />
        {children}
      </div>
    </AppShell>
  );
}
