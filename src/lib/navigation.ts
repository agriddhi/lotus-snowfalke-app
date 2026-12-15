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
    description: "Daily check-in saved privately on this device; cloud sync planned.",
  },
  {
    href: "/lotus/journal",
    label: "Journal",
    description: "Private journal saved on this device; never public by default.",
  },
  {
    href: "/lotus/habits",
    label: "Habits",
    description: "Gentle habit tracking on this device, without streak pressure.",
  },
] as const;

export const LOTUS_SUPPORT_LINKS = [
  { href: "/lotus/pet", label: "Pet" },
  { href: "/lotus/progress", label: "Progress" },
  { href: "/lotus/settings", label: "Settings" },
] as const;
