export type LotusSection = {
  href: string;
  label: string;
  description: string;
  icon: string;
};

/**
 * Desktop sidebar order (Milestone 2 shell). Every href is a real
 * route: Goals opened in Milestone 5 and Wellness/Rhythm/Budget in
 * Milestone 6; Rewards opens the real points/badges page.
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
    description: "Goals, milestones, and tasks on this device, at your pace.",
  },
  {
    href: "/lotus/wellness",
    label: "Wellness",
    icon: "♡",
    description: "Mood/energy history, sleep log, and weekly/monthly summaries — private, descriptive only.",
  },
  {
    href: "/lotus/rhythm",
    label: "Rhythm",
    icon: "♪",
    description: "Your personal patterns (energy, mood, focus, sleep); optional separate period tracking, off by default.",
  },
  {
    href: "/lotus/budget",
    label: "Budget",
    icon: "◐",
    description: "Private monthly budget: income, expenses, savings goal. Manual entries only, never public.",
  },
  {
    href: "/lotus/pet",
    label: "Pet",
    icon: "🐾",
    description: "Your pet sanctuary: animated pixel cat, outfits, backgrounds, and your collection.",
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
  description: "Snowflake social & creative space — labelled previews; social features coming soon.",
};

export const LOTUS_SUPPORT_LINKS = [
  { href: "/lotus/pet", label: "Pet" },
  { href: "/lotus/progress", label: "Progress" },
  { href: "/lotus/settings", label: "Settings" },
] as const;
