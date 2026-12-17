import { describe, expect, it } from "vitest";
import {
  DEFAULT_REMINDER_SETTINGS,
  nextReminderAt,
  parseReminderSettings,
  serializeReminderSettings,
  validateReminderSettings,
} from "./reminders";

describe("reminder settings validation + storage", () => {
  it("defaults to off at 09:00", () => {
    expect(parseReminderSettings(null)).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(DEFAULT_REMINDER_SETTINGS).toEqual({ enabled: false, time: "09:00" });
  });

  it("round-trips valid settings", () => {
    const settings = { enabled: true, time: "21:30" };
    expect(parseReminderSettings(serializeReminderSettings(settings))).toEqual(settings);
  });

  it("falls back safely for corrupt/foreign/invalid data", () => {
    expect(parseReminderSettings("nope")).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(
      parseReminderSettings(JSON.stringify({ kind: "other", version: 1, settings: {} })),
    ).toEqual(DEFAULT_REMINDER_SETTINGS);
    expect(
      parseReminderSettings(
        JSON.stringify({
          kind: "lotus-reminders",
          version: 1,
          settings: { enabled: "yes", time: "25:99" },
        }),
      ),
    ).toEqual(DEFAULT_REMINDER_SETTINGS);
  });

  it("validates time format", () => {
    expect(validateReminderSettings({ enabled: true, time: "07:15" })).toBeNull();
    expect(validateReminderSettings({ enabled: true, time: "7:15" })).toMatch(/HH:MM/);
    expect(validateReminderSettings({ enabled: true, time: "24:00" })).toMatch(/HH:MM/);
    expect(validateReminderSettings({ enabled: true, time: "" })).toMatch(/HH:MM/);
  });
});

describe("nextReminderAt", () => {
  const now = new Date(2026, 11, 16, 10, 30); // 16 Dec 2026, 10:30 local

  it("is null when disabled (even with a valid time)", () => {
    expect(nextReminderAt({ enabled: false, time: "21:00" }, now)).toBeNull();
  });

  it("schedules later today when the time is still ahead", () => {
    const next = nextReminderAt({ enabled: true, time: "21:00" }, now);
    expect(next?.getDate()).toBe(16);
    expect(next?.getHours()).toBe(21);
    expect(next?.getMinutes()).toBe(0);
  });

  it("rolls to tomorrow when the time has passed (incl. exact-now)", () => {
    const tomorrow = nextReminderAt({ enabled: true, time: "09:00" }, now);
    expect(tomorrow?.getDate()).toBe(17);
    const exact = nextReminderAt(
      { enabled: true, time: "10:30" },
      new Date(2026, 11, 16, 10, 30, 0),
    );
    expect(exact?.getDate()).toBe(17);
  });

  it("returns null for invalid times instead of guessing", () => {
    expect(nextReminderAt({ enabled: true, time: "99:99" }, now)).toBeNull();
  });
});
