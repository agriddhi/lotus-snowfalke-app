export const TIME_BANDS = ["morning", "day", "dusk", "night"] as const;

export type TimeBand = (typeof TIME_BANDS)[number];

/**
 * Prototype schedule for the CSS-only time-of-day background.
 * Boundaries are not yet product-owner-approved or tied to user location.
 */
export function bandForHour(hour: number): TimeBand {
  if (!Number.isFinite(hour)) {
    return "day";
  }

  const normalizedHour = ((Math.floor(hour) % 24) + 24) % 24;

  if (normalizedHour < 5 || normalizedHour >= 21) {
    return "night";
  }

  if (normalizedHour < 11) {
    return "morning";
  }

  if (normalizedHour < 17) {
    return "day";
  }

  return "dusk";
}
