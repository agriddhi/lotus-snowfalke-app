import { describe, expect, it } from "vitest";
import { PREVIEW_NOTICE, SAFETY_FOUNDATIONS, SNOWFLAKE_SECTIONS } from "./snowflake";

describe("Snowflake foundation structure (Milestone 8)", () => {
  it("defines the 11 preview screens as real /snowflake routes", () => {
    expect(SNOWFLAKE_SECTIONS.map((section) => section.href)).toEqual([
      "/snowflake",
      "/snowflake/profile",
      "/snowflake/friends",
      "/snowflake/communities",
      "/snowflake/groups",
      "/snowflake/wish-corner",
      "/snowflake/rant-corner",
      "/snowflake/studio",
      "/snowflake/games",
      "/snowflake/challenges",
      "/snowflake/customize",
    ]);
    const hrefs = SNOWFLAKE_SECTIONS.map((section) => section.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const section of SNOWFLAKE_SECTIONS) {
      expect(section.label.trim().length).toBeGreaterThan(0);
      expect(section.icon.trim().length).toBeGreaterThan(0);
      expect(section.description.trim().length).toBeGreaterThan(10);
    }
  });

  it("preview copy never claims live social features", () => {
    expect(PREVIEW_NOTICE).toMatch(/Preview — coming soon/);
    expect(PREVIEW_NOTICE).toMatch(/no real posts, messages, friendships/);
  });

  it("safety foundations cover every pre-launch requirement", () => {
    const ids = SAFETY_FOUNDATIONS.map((item) => item.id);
    for (const required of [
      "privacy-controls",
      "report",
      "block",
      "mute",
      "moderation",
      "rate-limits",
      "age-safeguards",
      "guidelines",
    ]) {
      expect(ids).toContain(required);
    }
    for (const item of SAFETY_FOUNDATIONS) {
      expect(item.detail.trim().length).toBeGreaterThan(30);
    }
  });
});
