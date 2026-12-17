export type LotusSection = {
  href: string;
  label: string;
  description: string;
  icon: string;
};

/**
 * Desktop sidebar order (Milestone 2 shell). Every href is a real
 * route: Phase 6 items (Goals/Wellness/Budget) open honest reserved
 * pages; Rewards opens the real points/badges page.
 */
export const LOTUS_SECTIONS: readonly LotusSection[] = [
  {
    href: "/lotus",
    label: "Home",
    icon: "⌂",
    description: "A calm overview; no personal data or invented progress.",
  },
  {
    href: "/lotus/check-in",
    label: "Check-in",
    icon: "🪷",
    description: "Daily check-in on this device + private account sync when signed in.",
  },
  {
    href: "/lotus/journal",
    label: "Journal",
    icon: "✎",
    description: "Private journal on this device + account sync when signed in; never public by default.",
  },
  {
    href: "/lotus/habits",
    label: "Habits",
    icon: "✓",
    description: "Gentle habit tracking without streak pressure, on this device + account sync.",
  },
  {
    href: "/lotus/goals",
    label: "Goals",
    icon: "◎",
    description: "Goals and milestones are planned for a later phase; nothing is tracked yet.",
  },
  {
    href: "/lotus/wellness",
    label: "Wellness",
    icon: "♡",
    description: "Wellness logs (sleep, movement, hydration) are planned for a later phase.",
  },
  {
    href: "/lotus/budget",
    label: "Budget",
    icon: "◐",
    description: "Private budget tracking is planned for a later phase; no financial data is collected.",
  },
  {
    href: "/lotus/pet",
    label: "Pet",
    icon: "🐾",
    description: "Your gentle pet companion, on this device + account sync when signed in.",
  },
  {
    href: "/lotus/rewards",
    label: "Rewards",
    icon: "⭐",
    description: "Points balance, history, badges, and accessory purchases.",
  },
  {
    href: "/lotus/progress",
    label: "Progress",
    icon: "📈",
    description: "A gentle last-7-days summary across your Lotus activity.",
  },
  {
    href: "/lotus/settings",
    label: "Settings",
    icon: "⚙",
    description: "Appearance, reminders, profile, and your data controls.",
  },
] as const;

export const SNOWFLAKE_SECTION: LotusSection = {
  href: "/snowflake",
  label: "Explore",
  icon: "❄",
  description: "Snowflake social space — preview only until its development phase.",
};

export const LOTUS_SUPPORT_LINKS = [
  { href: "/lotus/pet", label: "Pet" },
  { href: "/lotus/progress", label: "Progress" },
  { href: "/lotus/settings", label: "Settings" },
] as const;
