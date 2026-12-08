import { describe, expect, it } from "vitest";
import {
  createLocalPreferencesExport,
  LOCAL_PREFERENCES_EXPORT_FILENAME,
  LOCAL_PREFERENCES_EXPORT_KIND,
  LOCAL_PREFERENCES_EXPORT_VERSION,
  resetLocalPreferencesDefaults,
  serializeLocalPreferencesExport,
} from "./local-preferences";

describe("local preferences export + reset", () => {
  it("exports only actual local appearance preferences + safe metadata", () => {
    const value = createLocalPreferencesExport(
      "minimalist",
      false,
      "2026-12-08T15:30:00.000Z",
    );

    expect(value).toEqual({
      kind: LOCAL_PREFERENCES_EXPORT_KIND,
      version: LOCAL_PREFERENCES_EXPORT_VERSION,
      exportedAt: "2026-12-08T15:30:00.000Z",
      preferences: {
        theme: "minimalist",
        effectsEnabled: false,
      },
    });

    const serialized = serializeLocalPreferencesExport(value);
    expect(serialized.endsWith("\n")).toBe(true);
    expect(JSON.parse(serialized)).toEqual(value);
    expect(serialized).not.toMatch(
      /journal|check.?in|health|password|token|secret|email|profile/i,
    );
    expect(LOCAL_PREFERENCES_EXPORT_FILENAME).toBe(
      "lotus-local-preferences.json",
    );
  });

  it("reset returns known safe defaults", () => {
    expect(resetLocalPreferencesDefaults()).toEqual({
      theme: "pixel-kawaii",
      effectsEnabled: true,
    });
  });
});
