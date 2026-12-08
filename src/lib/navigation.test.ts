import { describe, expect, it } from "vitest";
import { LOTUS_SECTIONS, LOTUS_SUPPORT_LINKS } from "./navigation";

describe("Lotus navigation", () => {
  it("provides real routes for the responsive shell", () => {
    expect(LOTUS_SECTIONS.map((section) => section.href)).toEqual([
      "/lotus",
      "/lotus/check-in",
      "/lotus/journal",
      "/lotus/habits",
    ]);

    expect(LOTUS_SUPPORT_LINKS).toEqual([
      { href: "/lotus/pet", label: "Pet" },
      { href: "/lotus/progress", label: "Progress" },
      { href: "/lotus/settings", label: "Settings" },
    ]);
  });

  it("does not link Snowflake from Lotus navigation", () => {
    const links = [...LOTUS_SECTIONS, ...LOTUS_SUPPORT_LINKS];
    expect(links.some((section) => section.href.startsWith("/snowflake"))).toBe(
      false,
    );
  });

  it("uses concise accessible labels", () => {
    for (const section of [...LOTUS_SECTIONS, ...LOTUS_SUPPORT_LINKS]) {
      expect(section.label.trim().length).toBeGreaterThan(0);
      expect(section.label.length).toBeLessThan(30);
      expect(section.href.startsWith("/lotus")).toBe(true);
    }
  });
});
