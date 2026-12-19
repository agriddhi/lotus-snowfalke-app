/**
 * Snowflake space structure (Milestone 8 — foundation previews).
 * Every href below is a real route rendering an honestly-labelled
 * preview: no social posts, messages, friendships, or group
 * memberships exist yet, and nothing here claims otherwise.
 * Public social features stay locked until the safety foundations
 * in SAFETY_FOUNDATIONS are implemented and reviewed.
 */
export type SnowflakeSection = {
  href: string;
  label: string;
  icon: string;
  description: string;
};

export const SNOWFLAKE_SECTIONS: readonly SnowflakeSection[] = [
  {
    href: "/snowflake",
    label: "Home",
    icon: "❄",
    description: "Your Snowflake home and (future) feed preview.",
  },
  {
    href: "/snowflake/profile",
    label: "Profile",
    icon: "◯",
    description: "Your shared-account profile shell — public view not active yet.",
  },
  {
    href: "/snowflake/friends",
    label: "Friends",
    icon: "♡",
    description: "Friend requests and close circles — coming soon, approval-first.",
  },
  {
    href: "/snowflake/communities",
    label: "Communities",
    icon: "◎",
    description: "Topic communities — coming soon, moderated spaces.",
  },
  {
    href: "/snowflake/groups",
    label: "Private groups",
    icon: "🔒",
    description: "Invite-only private groups — coming soon.",
  },
  {
    href: "/snowflake/wish-corner",
    label: "Wish corner",
    icon: "✨",
    description: "A gentle corner for hopes and wishes — coming soon.",
  },
  {
    href: "/snowflake/rant-corner",
    label: "Rant corner",
    icon: "💬",
    description: "A venting corner with kindness rules — coming soon.",
  },
  {
    href: "/snowflake/studio",
    label: "Creative studio",
    icon: "🎨",
    description: "Drawing, writing, and photo-frame tools — coming soon.",
  },
  {
    href: "/snowflake/games",
    label: "Mini games",
    icon: "🎲",
    description: "Gentle mini games — coming soon.",
  },
  {
    href: "/snowflake/challenges",
    label: "Challenges",
    icon: "🏁",
    description: "Kind, pressure-free community challenges — coming soon.",
  },
  {
    href: "/snowflake/customize",
    label: "Customize",
    icon: "🪩",
    description: "Snowflake frames and themes — preview, with today's real theme controls.",
  },
] as const;

/**
 * Required before any public social functionality launches.
 * Each item is currently PLANNED (not implemented) — previews say so.
 */
export const SAFETY_FOUNDATIONS: readonly { id: string; label: string; detail: string }[] = [
  {
    id: "privacy-controls",
    label: "Privacy controls",
    detail:
      "Granular visibility for every post, profile field, and group — private by default, enforced by the database, never by hiding buttons.",
  },
  {
    id: "report",
    label: "Report",
    detail:
      "One-tap reporting on posts, profiles, messages, and groups, with a reviewed queue behind it.",
  },
  {
    id: "block",
    label: "Block",
    detail:
      "Blocking removes contact both ways and hides the blocked person across Snowflake.",
  },
  {
    id: "mute",
    label: "Mute",
    detail:
      "Mute a person, thread, or community without the drama of blocking.",
  },
  {
    id: "moderation",
    label: "Moderation",
    detail:
      "Trained human moderation plus clear escalation paths — automated filters assist, people decide.",
  },
  {
    id: "rate-limits",
    label: "Rate limits",
    detail:
      "Posting, messaging, and friend-request limits on the trusted backend to slow spam and pile-ons.",
  },
  {
    id: "age-safeguards",
    label: "Age-appropriate safeguards",
    detail:
      "Signup age checks, age-gated spaces, and stricter defaults for younger users before launch.",
  },
  {
    id: "guidelines",
    label: "Community guidelines",
    detail:
      "Published rules for kindness and safety, linked from every corner — draft preview available now.",
  },
] as const;

export const PREVIEW_NOTICE =
  "Preview — coming soon. Nothing here is live: there are no real posts, messages, friendships, or group memberships yet, and creating an account does not connect you to anyone.";
