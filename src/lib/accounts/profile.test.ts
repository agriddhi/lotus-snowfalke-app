import { describe, expect, it } from "vitest";
import {
  createProfileDraft,
  PRIVATE_PROFILE_DEFAULTS,
  profileToDatabaseInsert,
} from "./profile";

describe("private profile foundation", () => {
  it("applies private + opt-in-off defaults", () => {
    expect(PRIVATE_PROFILE_DEFAULTS).toEqual({
      profileVisibility: "private",
      journalPrivate: true,
      checkInsPrivate: true,
      healthDataOptIn: false,
      sensitiveModulesEnabled: false,
      remindersEnabled: false,
    });
  });

  it("creates a validated draft without inventing identity or timestamps", () => {
    expect(createProfileDraft("Tester_123")).toEqual({
      username: "Tester_123",
      ...PRIVATE_PROFILE_DEFAULTS,
    });
  });

  it("rejects invalid usernames + injected unsafe values", () => {
    expect(() => createProfileDraft("admin")).toThrow("reserved");
    expect(() => createProfileDraft("admin")).not.toThrow("account exists");
    expect(() => createProfileDraft("test er")).toThrow(
      "letters, numbers, and underscores",
    );
    expect(() => createProfileDraft("")).toThrow("Enter a username");
  });

  it("maps only profile fields + requires an authenticated id", () => {
    const draft = createProfileDraft("Tester_123");
    expect(profileToDatabaseInsert(draft, "00000000-0000-4000-8000-000000000001")).toEqual({
      id: "00000000-0000-4000-8000-000000000001",
      username: "Tester_123",
      profile_visibility: "private",
      journal_private: true,
      check_ins_private: true,
      health_data_opt_in: false,
      sensitive_modules_enabled: false,
      reminders_enabled: false,
    });
    expect(() => profileToDatabaseInsert(draft, "")).toThrow(
      "authenticated user id",
    );
  });
});
