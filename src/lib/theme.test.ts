import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME,
  EFFECTS_STORAGE_KEY,
  isTheme,
  THEME_LABELS,
  THEME_STORAGE_KEY,
  THEMES,
} from "./theme";

describe("theme foundation", () => {
  it("offers exactly Pixel-kawaii and Minimalist", () => {
    expect(THEMES).toEqual(["pixel-kawaii", "minimalist"]);
    expect(THEME_LABELS).toEqual({
      "pixel-kawaii": "Pixel-kawaii",
      minimalist: "Minimalist",
    });
  });

  it("uses Pixel-kawaii by default", () => {
    expect(DEFAULT_THEME).toBe("pixel-kawaii");
  });

  it("accepts only known themes", () => {
    expect(isTheme("pixel-kawaii")).toBe(true);
    expect(isTheme("minimalist")).toBe(true);
    expect(isTheme("other-theme")).toBe(false);
    expect(isTheme("")).toBe(false);
    expect(isTheme(null)).toBe(false);
    expect(isTheme(undefined)).toBe(false);
    expect(isTheme(42)).toBe(false);
  });

  it("keeps persistence keys stable", () => {
    expect(THEME_STORAGE_KEY).toBe("lotus-theme");
    expect(EFFECTS_STORAGE_KEY).toBe("lotus-effects");
  });
});
