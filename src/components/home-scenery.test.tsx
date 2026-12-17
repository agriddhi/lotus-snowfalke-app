// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HomeDashboard } from "./home-dashboard";

beforeEach(() => {
  const data = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, String(value));
      },
      removeItem: (key: string) => {
        data.delete(key);
      },
      clear: () => data.clear(),
    },
  });
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("Lotus home sanctuary dashboard (real empty state)", () => {
  it("renders quick actions + all widget sections with honest empty states", async () => {
    render(<HomeDashboard />);

    // Quick actions are real routes (wait for the async local load first).
    expect(
      (await screen.findByRole("link", { name: /new journal entry/i })).getAttribute("href"),
    ).toBe("/lotus/journal");
    expect(screen.getByRole("link", { name: /add habit/i }).getAttribute("href")).toBe(
      "/lotus/habits",
    );
    expect(screen.getByRole("link", { name: /add goal/i }).getAttribute("href")).toBe(
      "/lotus/goals",
    );
    expect(
      screen.getByRole("link", { name: /daily check-in/i }).getAttribute("href"),
    ).toBe("#home-checkin");
    expect(
      screen.getByRole("link", { name: /view progress/i }).getAttribute("href"),
    ).toBe("/lotus/progress");

    // Widgets appear after local load with empty-but-honest copy.
    expect(await screen.findByRole("heading", { name: /daily check-in/i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /today's overview/i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /pet sanctuary/i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /goals & milestones/i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /personal progress/i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /daily inspiration/i })).toBeTruthy();
    expect(screen.getByText(/no habits yet/i)).toBeTruthy();

    // No invented statistics anywhere.
    expect(document.body.textContent).not.toContain("1,240");
    expect(document.body.textContent).not.toContain("3/5");
  });

  it("customize mode hides a widget and restore brings defaults back", async () => {
    render(<HomeDashboard />);
    await screen.findByRole("heading", { name: /daily check-in/i });

    fireEvent.click(screen.getByRole("button", { name: /customize dashboard/i }));
    const hideButtons = await screen.findAllByRole("button", { name: "Hide" });
    expect(hideButtons.length).toBeGreaterThan(0);

    fireEvent.click(hideButtons[0]);
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: /daily check-in/i })).toBeNull(),
    );

    fireEvent.click(screen.getByRole("button", { name: /restore defaults/i }));
    expect(await screen.findByRole("heading", { name: /daily check-in/i })).toBeTruthy();
  });
});
