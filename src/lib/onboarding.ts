/**
 * Onboarding preferences (local-device slice).
 * Display name, avatar choice, and interests are stored only in
 * this browser (versioned safe JSON, same pattern as other local
 * stores). They personalize greetings/avatar locally; they are not
 * account profile fields (the cloud profile has no display_name —
 * username from signup prefills Settings instead).
 */

export const ONBOARDING_STORAGE_KIND = "lotus-onboarding";
export const ONBOARDING_STORAGE_VERSION = 1;
export const ONBOARDING_STORAGE_KEY = "lotus-onboarding-v1";

export const DISPLAY_NAME_MAX = 30;

export const AVATAR_CHOICES = ["🪷", "🌸", "⭐", "🐾", "❄", "🦋"] as const;
export type AvatarChoice = (typeof AVATAR_CHOICES)[number];

export const INTEREST_CHOICES = [
  "Journaling",
  "Habits",
  "Sleep",
  "Movement",
  "Study & focus",
  "Mindfulness",
  "Creativity",
  "Kindness",
] as const;

export type OnboardingPrefs = {
  displayName: string;
  avatar: AvatarChoice | null;
  interests: string[];
  completed: boolean;
};

export const EMPTY_ONBOARDING_PREFS: OnboardingPrefs = {
  displayName: "",
  avatar: null,
  interests: [],
  completed: false,
};

export function validateDisplayName(value: string): string | null {
  if (value.trim().length > DISPLAY_NAME_MAX) {
    return `Keep your display name under ${DISPLAY_NAME_MAX} characters.`;
  }
  return null;
}

export function serializeOnboardingPrefs(prefs: OnboardingPrefs): string {
  return JSON.stringify({
    kind: ONBOARDING_STORAGE_KIND,
    version: ONBOARDING_STORAGE_VERSION,
    prefs,
  });
}

export function parseOnboardingPrefs(raw: string | null): OnboardingPrefs {
  if (!raw) return { ...EMPTY_ONBOARDING_PREFS };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== ONBOARDING_STORAGE_KIND ||
      (parsed as { version?: unknown }).version !== ONBOARDING_STORAGE_VERSION
    ) {
      return { ...EMPTY_ONBOARDING_PREFS };
    }
    const prefs = (parsed as { prefs?: Partial<OnboardingPrefs> }).prefs;
    if (!prefs || typeof prefs !== "object") return { ...EMPTY_ONBOARDING_PREFS };

    const displayName =
      typeof prefs.displayName === "string"
        ? prefs.displayName.trim().slice(0, DISPLAY_NAME_MAX)
        : "";
    const avatar =
      typeof prefs.avatar === "string" &&
      (AVATAR_CHOICES as readonly string[]).includes(prefs.avatar)
        ? (prefs.avatar as AvatarChoice)
        : null;
    const interests = Array.isArray(prefs.interests)
      ? [...new Set(prefs.interests.filter(
          (item): item is string =>
            typeof item === "string" &&
            (INTEREST_CHOICES as readonly string[]).includes(item),
        ))]
      : [];
    return {
      displayName,
      avatar,
      interests,
      completed: prefs.completed === true,
    };
  } catch {
    return { ...EMPTY_ONBOARDING_PREFS };
  }
}
