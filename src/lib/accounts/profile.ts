import { validateUsername } from "./username";

export type ProfileVisibility = "private";

export type PrivacyDefaults = {
  profileVisibility: ProfileVisibility;
  journalPrivate: boolean;
  checkInsPrivate: boolean;
  healthDataOptIn: boolean;
  sensitiveModulesEnabled: boolean;
  remindersEnabled: boolean;
};

export const PRIVATE_PROFILE_DEFAULTS = {
  profileVisibility: "private",
  journalPrivate: true,
  checkInsPrivate: true,
  healthDataOptIn: false,
  sensitiveModulesEnabled: false,
  remindersEnabled: false,
} as const satisfies PrivacyDefaults;

export type Profile = {
  id: string;
  username: string;
  createdAt: string;
  updatedAt: string;
} & PrivacyDefaults;

export type ProfileDraft = Omit<Profile, "id" | "createdAt" | "updatedAt"> & {
  id?: never;
};

export function createProfileDraft(username: unknown): ProfileDraft {
  const validation = validateUsername(username);

  if (!validation.ok) {
    throw new Error(validation.message);
  }

  return {
    username: validation.username,
    ...PRIVATE_PROFILE_DEFAULTS,
  };
}

export function profileToDatabaseInsert(profile: ProfileDraft, id: string) {
  if (!id) {
    throw new Error("An authenticated user id is required.");
  }

  return {
    id,
    username: profile.username,
    profile_visibility: profile.profileVisibility,
    journal_private: profile.journalPrivate,
    check_ins_private: profile.checkInsPrivate,
    health_data_opt_in: profile.healthDataOptIn,
    sensitive_modules_enabled: profile.sensitiveModulesEnabled,
    reminders_enabled: profile.remindersEnabled,
  };
}
