/**
 * Badge definitions — single source mirrored by the migration seed
 * (20261216000004_phase3_points_badges.sql). Awarding itself happens
 * in SQL (award_eligible_badges) from real activity counts; this list
 * is only for display names/descriptions/icons.
 */
export type BadgeDefinition = {
  id: string;
  name: string;
  description: string;
  icon: string;
};

export const BADGES: readonly BadgeDefinition[] = [
  {
    id: "first-steps",
    name: "First Steps",
    description: "Complete your first daily check-in",
    icon: "🌱",
  },
  {
    id: "gentle-week",
    name: "Gentle Week",
    description: "Check in on 3 different days",
    icon: "🪷",
  },
  {
    id: "journal-heart",
    name: "Journal Heart",
    description: "Save your first journal entry",
    icon: "✎",
  },
  {
    id: "storyteller",
    name: "Storyteller",
    description: "Save 5 journal entries",
    icon: "📖",
  },
  {
    id: "tiny-wins",
    name: "Tiny Wins",
    description: "Complete habits 10 times in total",
    icon: "✓",
  },
  {
    id: "pet-friend",
    name: "Pet Friend",
    description: "Welcome your pet companion",
    icon: "🐾",
  },
] as const;

export function badgeById(id: string): BadgeDefinition | null {
  return BADGES.find((badge) => badge.id === id) ?? null;
}
