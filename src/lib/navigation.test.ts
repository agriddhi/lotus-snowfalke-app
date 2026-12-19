import { describe, expect, it } from "vitest";
import {
  LOTUS_SECTIONS,
  LOTUS_SUPPORT_LINKS,
  SNOWFLAKE_SECTION,
} from "./navigation";

describe("Lotus navigation (Milestone 2 shell)", () => {
  it("provides real routes for the responsive shell incl. Milestone 5/6 sections", () => {
    expect(LOTUS_SECTIONS.map((section) => section.href)).toEqual([
      "/lotus",
      "/lotus/check-in",
      "/lotus/journal",
      "/lotus/habits",
      "/lotus/goals",
      "/lotus/wellness",
      "/lotus/rhythm",
      "/lotus/budget",
      "/lotus/pet",
      "/lotus/rewards",
      "/lotus/progress",
      "/lotus/settings",
    ]);

    expect(LOTUS_SUPPORT_LINKS).toEqual([
      { href: "/lotus/pet", label: "Pet" },
      { href: "/lotus/progress", label: "Progress" },
      { href: "/lotus/settings", label: "Settings" },
    ]);
  });

  it("Lotus sections stay inside /lotus; Snowflake is a separate switcher destination", () => {
    const links = [...LOTUS_SECTIONS, ...LOTUS_SUPPORT_LINKS];
    expect(links.some((section) => section.href.startsWith("/snowflake"))).toBe(
      false,
    );
    expect(SNOWFLAKE_SECTION.href).toBe("/snowflake");
    expect(SNOWFLAKE_SECTION.label).toBe("Explore");
  });

  it("every section has a concise label, an icon, and a description", () => {
    for (const section of [...LOTUS_SECTIONS, SNOWFLAKE_SECTION]) {
      expect(section.label.trim().length).toBeGreaterThan(0);
      expect(section.label.length).toBeLessThan(30);
      expect(section.icon.trim().length).toBeGreaterThan(0);
      expect(section.description.trim().length).toBeGreaterThan(10);
    }
  });
});
