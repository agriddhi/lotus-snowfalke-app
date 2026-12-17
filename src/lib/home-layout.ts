/**
 * Home dashboard layout personalization (local-device slice).
 * Widget order + hidden set persist in this browser only.
 * Unknown ids are dropped and missing defaults appended on parse,
 * so older saved layouts keep working.
 */

export const HOME_WIDGET_IDS = [
  "checkin",
  "overview",
  "pet",
  "goals",
  "progress",
  "inspiration",
] as const;

export type HomeWidgetId = (typeof HOME_WIDGET_IDS)[number];

export const HOME_LAYOUT_STORAGE_KEY = "lotus-home-layout-v1";
export const HOME_LAYOUT_KIND = "lotus-home-layout";
export const HOME_LAYOUT_VERSION = 1;

export type HomeLayout = {
  order: HomeWidgetId[];
  hidden: HomeWidgetId[];
};

export const DEFAULT_HOME_LAYOUT: HomeLayout = {
  order: [...HOME_WIDGET_IDS],
  hidden: [],
};

function isWidgetId(value: unknown): value is HomeWidgetId {
  return (
    typeof value === "string" &&
    (HOME_WIDGET_IDS as readonly string[]).includes(value)
  );
}

export function serializeHomeLayout(layout: HomeLayout): string {
  return JSON.stringify({
    kind: HOME_LAYOUT_KIND,
    version: HOME_LAYOUT_VERSION,
    layout,
  });
}

export function parseHomeLayout(raw: string | null): HomeLayout {
  if (!raw) return { order: [...HOME_WIDGET_IDS], hidden: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { kind?: unknown }).kind !== HOME_LAYOUT_KIND ||
      (parsed as { version?: unknown }).version !== HOME_LAYOUT_VERSION
    ) {
      return { order: [...HOME_WIDGET_IDS], hidden: [] };
    }
    const layout = (parsed as { layout?: Partial<HomeLayout> }).layout;
    if (!layout || typeof layout !== "object") {
      return { order: [...HOME_WIDGET_IDS], hidden: [] };
    }
    const seen = new Set<string>();
    const order: HomeWidgetId[] = [];
    for (const item of Array.isArray(layout.order) ? layout.order : []) {
      if (isWidgetId(item) && !seen.has(item)) {
        seen.add(item);
        order.push(item);
      }
    }
    for (const id of HOME_WIDGET_IDS) {
      if (!seen.has(id)) order.push(id);
    }
    const hidden = [
      ...new Set(
        (Array.isArray(layout.hidden) ? layout.hidden : []).filter(isWidgetId),
      ),
    ];
    return { order, hidden };
  } catch {
    return { order: [...HOME_WIDGET_IDS], hidden: [] };
  }
}

/** Move a widget one step in order (clamped at both ends). Pure. */
export function moveWidget(
  layout: HomeLayout,
  id: HomeWidgetId,
  direction: "up" | "down",
): HomeLayout {
  const order = [...layout.order];
  const index = order.indexOf(id);
  if (index < 0) return layout;
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= order.length) return layout;
  const [moved] = order.splice(index, 1);
  order.splice(target, 0, moved);
  return { ...layout, order };
}

export function toggleWidgetHidden(
  layout: HomeLayout,
  id: HomeWidgetId,
): HomeLayout {
  const hidden = layout.hidden.includes(id)
    ? layout.hidden.filter((item) => item !== id)
    : [...layout.hidden, id];
  return { ...layout, hidden };
}

export function visibleWidgets(layout: HomeLayout): HomeWidgetId[] {
  return layout.order.filter((id) => !layout.hidden.includes(id));
}
