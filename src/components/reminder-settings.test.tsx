// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { REMINDER_STORAGE_KEY, parseReminderSettings } from "@/lib/reminders";
import { ReminderSettings } from "./reminder-settings";

beforeEach(() => {
  // jsdom here has no working localStorage; stub a minimal in-memory one.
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

describe("ReminderSettings", () => {
  it("toggles on and persists the preference on this device", async () => {
    render(<ReminderSettings />);
    const toggle = await screen.findByRole("button", { name: /reminder off/i });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(toggle);

    await waitFor(() =>
      expect(
        screen
          .getByRole("button", { name: /reminder on/i })
          .getAttribute("aria-pressed"),
      ).toBe("true"),
    );
    const stored = parseReminderSettings(
      window.localStorage.getItem(REMINDER_STORAGE_KEY),
    );
    expect(stored.enabled).toBe(true);
  });

  it("states the open-tab limit honestly", async () => {
    render(<ReminderSettings />);
    await screen.findByRole("button", { name: /reminder off/i });
    expect(screen.getByText(/while this app\/tab is open/i)).toBeTruthy();
  });
});
