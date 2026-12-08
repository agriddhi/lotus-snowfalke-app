export type LotusSection = {
  href: string;
  label: string;
  description: string;
};

export const LOTUS_SECTIONS: readonly LotusSection[] = [
  {
    href: "/lotus",
    label: "Home",
    description: "A calm overview; no personal data or invented progress.",
  },
  {
    href: "/lotus/check-in",
    label: "Check-in",
    description: "Daily check-in will be built only after Phase 1 verification.",
  },
  {
    href: "/lotus/journal",
    label: "Journal",
    description: "Private journaling will be built in a later approved task.",
  },
  {
    href: "/lotus/habits",
    label: "Habits",
    description: "Gentle habit tracking will be built in a later approved task.",
  },
] as const;

export const LOTUS_SUPPORT_LINKS = [
  { href: "/lotus/pet", label: "Pet" },
  { href: "/lotus/progress", label: "Progress" },
  { href: "/lotus/settings", label: "Settings" },
] as const;
