// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LotusNav } from "./lotus-nav";

vi.mock("next/navigation", () => ({
  usePathname: () => "/lotus/journal",
}));

afterEach(() => {
  cleanup();
});

describe("LotusNav (Milestone 2 shell)", () => {
  it("renders desktop switcher, all sections, profile/points/collapse, and mobile actions", () => {
    render(<LotusNav pointsBalance={120} userLabel="maya@example.com" />);

    // Space switcher: Lotus active here, Snowflake links to preview.
    expect(screen.getByRole("link", { name: "Snowflake" }).getAttribute("href")).toBe(
      "/snowflake",
    );
    expect(screen.getByText("Lotus", { selector: ".space-switcher-active" })).toBeTruthy();

    // All desktop sections present with icons.
    for (const label of ["Home", "Journal", "Habits", "Goals", "Wellness", "Budget", "Pet", "Rewards", "Progress", "Settings"]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }

    // Active state follows the mocked pathname.
    const journalLinks = screen.getAllByRole("link", { name: /journal/i });
    expect(journalLinks.some((link) => link.getAttribute("aria-current") === "page")).toBe(true);

    // Sidebar bottom: profile, real points, collapse control.
    expect(screen.getByText("maya@example.com")).toBeTruthy();
    expect(screen.getByText("120 points")).toBeTruthy();
    expect(screen.getByRole("button", { name: /collapse/i })).toBeTruthy();

    // Mobile: quick-add + More buttons exist.
    expect(screen.getByRole("button", { name: /quick add/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /more destinations/i })).toBeTruthy();
  });

  it("More sheet lists every section plus Snowflake Explore, and closes on navigate click", async () => {
    render(<LotusNav pointsBalance={null} userLabel={null} />);
    fireEvent.click(screen.getByRole("button", { name: /more destinations/i }));
    expect(screen.getByText("More in Lotus")).toBeTruthy();
    expect(screen.getAllByText("Budget").length).toBeGreaterThan(1);
    expect(screen.getAllByText("Explore").length).toBeGreaterThan(0);

    const sheet = screen.getByRole("dialog");
    fireEvent.click(within(sheet).getByRole("link", { name: /budget/i }));
    expect(screen.queryByText("More in Lotus")).toBeNull();
  });

  it("signed-out sidebar shows sign-in-to-earn points text", () => {
    render(<LotusNav pointsBalance={null} userLabel={null} />);
    expect(screen.getByText("Sign in to earn points")).toBeTruthy();
    expect(screen.getByText("Guest profile")).toBeTruthy();
  });
});
