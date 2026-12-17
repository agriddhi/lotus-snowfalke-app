// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeaderGreeting, NotificationsButton } from "./header-greeting";

vi.mock("next/navigation", () => ({
  usePathname: () => "/lotus/journal",
}));

afterEach(() => {
  cleanup();
});

describe("HeaderGreeting", () => {
  it("renders a welcome greeting and Lotus breadcrumb for the route", async () => {
    render(<HeaderGreeting />);
    expect(screen.getByText("Journal")).toBeTruthy();
    expect(screen.getByText(/Lotus/)).toBeTruthy();
    // Greeting word fills in after hydration (client clock).
    expect(await screen.findByText(/Good (morning|afternoon|evening)/i)).toBeTruthy();
  });
});

describe("NotificationsButton", () => {
  it("shows an honest empty state with real links, no fake count", () => {
    render(<NotificationsButton />);
    expect(screen.getByText(/No notifications yet\./)).toBeTruthy();
    expect(screen.getByRole("link", { name: /points & badges/i }).getAttribute("href")).toBe(
      "/lotus/rewards",
    );
    expect(screen.getByRole("link", { name: /visit your pet/i }).getAttribute("href")).toBe(
      "/lotus/pet",
    );
  });
});
