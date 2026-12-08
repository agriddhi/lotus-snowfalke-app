import { describe, expect, it } from "vitest";
import { validateUsername } from "./username";

describe("username validation", () => {
  it.each(["tester", "Tester_123", "a1_2"].map((value) => [value]))(
    "accepts safe username %s",
    (value) => {
      expect(validateUsername(value)).toEqual({
        ok: true,
        username: value,
        usernameLower: value.toLowerCase(),
      });
    },
  );

  it("accepts letters + numbers + single internal underscores", () => {
    expect(validateUsername("Pixel_Kawaii_15")).toEqual({
      ok: true,
      username: "Pixel_Kawaii_15",
      usernameLower: "pixel_kawaii_15",
    });
  });

  it("rejects empty + surrounding whitespace + invalid characters", () => {
    expect(validateUsername("")).toMatchObject({ ok: false, reason: "empty" });
    expect(validateUsername("   ")).toMatchObject({ ok: false, reason: "empty" });
    expect(validateUsername(" tester")).toMatchObject({
      ok: false,
      reason: "surrounding_whitespace",
    });
    expect(validateUsername("tester ")).toMatchObject({
      ok: false,
      reason: "surrounding_whitespace",
    });
    expect(validateUsername("test er")).toMatchObject({
      ok: false,
      reason: "invalid_characters",
    });
    expect(validateUsername("test-er")).toMatchObject({
      ok: false,
      reason: "invalid_characters",
    });
    expect(validateUsername("test.er")).toMatchObject({
      ok: false,
      reason: "invalid_characters",
    });
    expect(validateUsername("testér")).toMatchObject({
      ok: false,
      reason: "invalid_characters",
    });
    expect(validateUsername("test\ner")).toMatchObject({
      ok: false,
      reason: "invalid_characters",
    });
    expect(validateUsername("@tester")).toMatchObject({
      ok: false,
      reason: "invalid_characters",
    });
    expect(validateUsername(42)).toMatchObject({ ok: false, reason: "empty" });
  });

  it("enforces length", () => {
    expect(validateUsername("ab")).toMatchObject({ ok: false, reason: "too_short" });
    expect(validateUsername("a".repeat(25))).toMatchObject({
      ok: false,
      reason: "too_long",
    });
    expect(validateUsername("a".repeat(24))).toMatchObject({ ok: true });
  });

  it("rejects underscore placement + repetition", () => {
    expect(validateUsername("_tester")).toMatchObject({
      ok: false,
      reason: "leading_or_trailing_underscore",
    });
    expect(validateUsername("tester_")).toMatchObject({
      ok: false,
      reason: "leading_or_trailing_underscore",
    });
    expect(validateUsername("test__er")).toMatchObject({
      ok: false,
      reason: "repeated_underscore",
    });
  });

  it("rejects reserved names case-insensitively + without revealing account existence", () => {
    for (const name of ["admin", "ADMIN", "Snowflake", "profile", "root", "support"]) {
      expect(validateUsername(name)).toMatchObject({ ok: false, reason: "reserved" });
    }

    const failure = validateUsername("admin");
    expect(failure.ok).toBe(false);
    if (!failure.ok) {
      expect(failure.message).not.toMatch(/account exists|taken|registered|email/i);
    }
  });

  it("rejects surrounding whitespace instead of silently trimming", () => {
    expect(validateUsername(" tester ")).not.toMatchObject({
      ok: true,
      username: "tester",
    });
  });
});
