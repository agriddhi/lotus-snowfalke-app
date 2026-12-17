import { describe, expect, it } from "vitest";
import {
  DEFAULT_HOME_LAYOUT,
  HOME_WIDGET_IDS,
  moveWidget,
  parseHomeLayout,
  serializeHomeLayout,
  toggleWidgetHidden,
  visibleWidgets,
} from "./home-layout";

describe("home layout storage", () => {
  it("defaults to all widgets in order, none hidden", () => {
    expect(parseHomeLayout(null)).toEqual(DEFAULT_HOME_LAYOUT);
    expect(parseHomeLayout("nope")).toEqual(DEFAULT_HOME_LAYOUT);
    expect(
      parseHomeLayout(JSON.stringify({ kind: "other", version: 1, layout: {} })),
    ).toEqual(DEFAULT_HOME_LAYOUT);
  });

  it("round-trips order + hidden", () => {
    const layout = {
      order: [...HOME_WIDGET_IDS].reverse(),
      hidden: ["goals" as const],
    };
    expect(parseHomeLayout(serializeHomeLayout(layout))).toEqual(layout);
  });

  it("drops unknown ids, dedupes, and appends missing defaults", () => {
    const parsed = parseHomeLayout(
      JSON.stringify({
        kind: "lotus-home-layout",
        version: 1,
        layout: {
          order: ["pet", "pet", "bogus", "checkin"],
          hidden: ["pet", "pet", "nope"],
        },
      }),
    );
    expect(parsed.order[0]).toBe("pet");
    expect(parsed.order[1]).toBe("checkin");
    expect(parsed.order).toHaveLength(HOME_WIDGET_IDS.length);
    expect(new Set(parsed.order).size).toBe(HOME_WIDGET_IDS.length);
    expect(parsed.hidden).toEqual(["pet"]);
  });
});

describe("home layout moves", () => {
  it("moves widgets up/down with clamping", () => {
    const moved = moveWidget(DEFAULT_HOME_LAYOUT, "pet", "up");
    expect(moved.order).toEqual([
      "checkin",
      "pet",
      "overview",
      "goals",
      "progress",
      "inspiration",
    ]);
    expect(moveWidget(DEFAULT_HOME_LAYOUT, "checkin", "up")).toEqual(
      DEFAULT_HOME_LAYOUT,
    );
    expect(moveWidget(DEFAULT_HOME_LAYOUT, "inspiration", "down")).toEqual(
      DEFAULT_HOME_LAYOUT,
    );
    const down = moveWidget(DEFAULT_HOME_LAYOUT, "checkin", "down");
    expect(down.order.slice(0, 2)).toEqual(["overview", "checkin"]);
  });

  it("toggles hidden and visibleWidgets filters in order", () => {
    const hidden = toggleWidgetHidden(DEFAULT_HOME_LAYOUT, "goals");
    expect(visibleWidgets(hidden)).not.toContain("goals");
    expect(visibleWidgets(hidden)).toHaveLength(HOME_WIDGET_IDS.length - 1);
    expect(toggleWidgetHidden(hidden, "goals")).toEqual(DEFAULT_HOME_LAYOUT);
  });
});
