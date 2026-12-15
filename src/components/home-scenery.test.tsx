import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LotusHomePage from "@/app/lotus/page";
import { TimeOfDayBackground } from "./time-of-day-background";

describe("Lotus home (reference-board layout)", () => {
  it("shows the board sections with honest statuses and real links", () => {
    const html = renderToStaticMarkup(<LotusHomePage />);

    expect(html).toContain("Welcome to Lotus");
    expect(html).toContain("Daily Check-in");
    expect(html).toContain("Daily Affirmation");
    expect(html).toContain("You are enough, just as you are");
    expect(html).toContain("Pet Companion");
    expect(html).toContain("Available now");
    expect(html).toContain("On this device");
    expect(html).toContain('href="/lotus/check-in"');
    expect(html).toContain('href="/lotus/journal"');
    expect(html).toContain('href="/lotus/habits"');
    expect(html).toContain('href="/lotus/pet"');
    expect(html).toContain('href="/lotus/progress"');
    expect(html).toContain('href="/lotus/settings"');
  });

  it("does not invent progress numbers for unbuilt features", () => {
    const html = renderToStaticMarkup(<LotusHomePage />);
    expect(html).not.toMatch(/\b\d+\/\d+\b/);
    expect(html).not.toContain("streak lost");
  });
});

describe("time-of-day scenery", () => {
  it("renders both decorative theme variants hidden from assistive tech", () => {
    const html = renderToStaticMarkup(<TimeOfDayBackground />);

    expect(html).toContain("scenery-pixel");
    expect(html).toContain("scenery-minimal");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("data-time=");
  });
});
