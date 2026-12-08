export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 24;

// Conservative Phase 2 proposal; product-owner approval + inappropriate-name review remain pending.
export const RESERVED_USERNAMES: readonly string[] = [
  "admin",
  "administrator",
  "root",
  "system",
  "support",
  "help",
  "moderator",
  "mod",
  "staff",
  "official",
  "lotus",
  "snowflake",
  "lotus_snowflake",
  "api",
  "auth",
  "login",
  "logout",
  "signup",
  "settings",
  "profile",
  "me",
  "you",
  "null",
  "undefined",
  "deleted",
  "deleted_user",
  "anonymous",
  "guest",
  "user",
  "username",
  "password",
  "security",
  "billing",
  "payment",
  "legal",
  "privacy",
  "terms",
] as const;

const reservedUsernames = new Set(RESERVED_USERNAMES);
const USERNAME_PATTERN = /^[A-Za-z0-9_]+$/;

export type UsernameValidationError =
  | "empty"
  | "surrounding_whitespace"
  | "too_short"
  | "too_long"
  | "invalid_characters"
  | "leading_or_trailing_underscore"
  | "repeated_underscore"
  | "reserved";

export type UsernameValidationResult =
  | { ok: true; username: string; usernameLower: string }
  | { ok: false; reason: UsernameValidationError; message: string };

export function validateUsername(value: unknown): UsernameValidationResult {
  if (typeof value !== "string" || value.length === 0) {
    return {
      ok: false,
      reason: "empty",
      message: "Enter a username.",
    };
  }

  if (value.trim().length === 0) {
    return {
      ok: false,
      reason: "empty",
      message: "Enter a username.",
    };
  }

  if (value !== value.trim()) {
    return {
      ok: false,
      reason: "surrounding_whitespace",
      message: "Remove spaces at the start or end.",
    };
  }

  if (value.length < USERNAME_MIN_LENGTH) {
    return {
      ok: false,
      reason: "too_short",
      message: `Use at least ${USERNAME_MIN_LENGTH} characters.`,
    };
  }

  if (value.length > USERNAME_MAX_LENGTH) {
    return {
      ok: false,
      reason: "too_long",
      message: `Use no more than ${USERNAME_MAX_LENGTH} characters.`,
    };
  }

  if (!USERNAME_PATTERN.test(value)) {
    return {
      ok: false,
      reason: "invalid_characters",
      message: "Use letters, numbers, and underscores only.",
    };
  }

  if (value.startsWith("_") || value.endsWith("_")) {
    return {
      ok: false,
      reason: "leading_or_trailing_underscore",
      message: "Do not start or end with an underscore.",
    };
  }

  if (value.includes("__")) {
    return {
      ok: false,
      reason: "repeated_underscore",
      message: "Do not use repeated underscores.",
    };
  }

  const usernameLower = value.toLowerCase();

  if (reservedUsernames.has(usernameLower)) {
    return {
      ok: false,
      reason: "reserved",
      message: "That username is reserved. Choose another.",
    };
  }

  return { ok: true, username: value, usernameLower };
}

export function normalizeUsernameForUniqueness(value: string): string {
  return value.toLowerCase();
}
