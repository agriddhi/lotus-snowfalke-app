import { describe, expect, it } from "vitest";
import {
  EMPTY_ONBOARDING_PREFS,
  parseOnboardingPrefs,
  serializeOnboardingPrefs,
  validateDisplayName,
} from "./onboarding";

describe("onboarding prefs", () => {
  it("round-trips valid prefs", () => {
    const prefs = {
      displayName: "Maya",
      avatar: "🌸" as const,
      interests: ["Journaling", "Habits"],
      completed: true,
    };
    expect(parseOnboardingPrefs(serializeOnboardingPrefs(prefs))).toEqual(prefs);
  });

  it("defaults empty/corrupt/foreign data", () => {
    expect(parseOnboardingPrefs(null)).toEqual(EMPTY_ONBOARDING_PREFS);
    expect(parseOnboardingPrefs("nope")).toEqual(EMPTY_ONBOARDING_PREFS);
    expect(
      parseOnboardingPrefs(JSON.stringify({ kind: "other", version: 1, prefs: {} })),
    ).toEqual(EMPTY_ONBOARDING_PREFS);
  });

  it("sanitizes avatar to choices, interests to known list, trims name", () => {
    const parsed = parseOnboardingPrefs(
      JSON.stringify({
        kind: "lotus-onboarding",
        version: 1,
        prefs: {
          displayName: "  Maya  ",
          avatar: "🚀",
          interests: ["Journaling", "Juggling", "Journaling", 42],
          completed: "yes",
        },
      }),
    );
    expect(parsed).toEqual({
      displayName: "Maya",
      avatar: null,
      interests: ["Journaling"],
      completed: false,
    });
  });

  it("validates display name length (empty is allowed — skippable)", () => {
    expect(validateDisplayName("")).toBeNull();
    expect(validateDisplayName("Maya")).toBeNull();
    expect(validateDisplayName("x".repeat(31))).toMatch(/30/);
  });
});
