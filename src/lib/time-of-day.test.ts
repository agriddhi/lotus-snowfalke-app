import { describe, expect, it } from "vitest";
import { bandForHour, TIME_BANDS } from "./time-of-day";

describe("time-of-day background", () => {
  it("exposes only safe prototype bands", () => {
    expect(TIME_BANDS).toEqual(["morning", "day", "dusk", "night"]);
  });

  it.each([
    [0, "night"],
    [4, "night"],
    [5, "morning"],
    [10, "morning"],
    [11, "day"],
    [16, "day"],
    [17, "dusk"],
    [20, "dusk"],
    [21, "night"],
    [23, "night"],
    [24, "night"],
    [-1, "night"],
  ])("maps hour %i to %s", (hour, band) => {
    expect(bandForHour(hour)).toBe(band);
  });

  it("wraps out-of-range finite hours without changing the band schedule", () => {
    expect(bandForHour(25)).toBe(bandForHour(1));
    expect(bandForHour(48)).toBe(bandForHour(0));
    expect(bandForHour(-24)).toBe(bandForHour(0));
  });

  it("uses a safe fallback for invalid input", () => {
    expect(bandForHour(Number.NaN)).toBe("day");
    expect(bandForHour(Number.POSITIVE_INFINITY)).toBe("day");
    expect(bandForHour(Number.NEGATIVE_INFINITY)).toBe("day");
  });
});
