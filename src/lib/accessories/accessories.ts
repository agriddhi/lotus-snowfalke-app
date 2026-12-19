/**
 * Sanctuary catalogue — single source mirrored by the DB seed in
 * migrations 05 (accessories) + 11 (sanctuary items). Prices are
 * internal points only: never purchasable with real money, never
 * cash-convertible, and spending is atomic in SQL (spend_accessory).
 *
 * Kinds: wearable accessories (worn all at once when owned), outfits,
 * backgrounds, wall decorations, and room objects. Free items
 * (price 0) are always available and are never inserted as owned
 * rows; priced items require ownership recorded by the spend RPC.
 */
export type ItemKind = "accessory" | "outfit" | "background" | "decoration";

export type AccessoryDefinition = {
  id: string;
  name: string;
  icon: string;
  price: number;
  kind: ItemKind;
};

export const ACCESSORIES: readonly AccessoryDefinition[] = [
  { id: "star-clip", name: "Star Clip", icon: "⭐", price: 50, kind: "accessory" },
  { id: "bow", name: "Pink Bow", icon: "🎀", price: 80, kind: "accessory" },
  { id: "scarf", name: "Cozy Scarf", icon: "🧣", price: 120, kind: "accessory" },
  { id: "crown", name: "Tiny Crown", icon: "👑", price: 250, kind: "accessory" },
] as const;

export const OUTFIT_ITEMS: readonly AccessoryDefinition[] = [
  { id: "none", name: "No outfit", icon: "🐱", price: 0, kind: "outfit" },
  { id: "spring-sweater", name: "Spring Sweater", icon: "🧶", price: 90, kind: "outfit" },
  { id: "star-hoodie", name: "Star Hoodie", icon: "🌟", price: 160, kind: "outfit" },
  { id: "rain-poncho", name: "Rain Poncho", icon: "☔", price: 140, kind: "outfit" },
] as const;

export const BACKGROUND_ITEMS: readonly AccessoryDefinition[] = [
  { id: "meadow", name: "Sunlit Meadow", icon: "🌸", price: 0, kind: "background" },
  { id: "cozy-room", name: "Cozy Room", icon: "🛋️", price: 0, kind: "background" },
  { id: "sunset-garden", name: "Sunset Garden", icon: "🌇", price: 150, kind: "background" },
  { id: "rainy-window", name: "Rainy Window", icon: "🌧️", price: 180, kind: "background" },
  { id: "starry-night", name: "Starry Night", icon: "🌌", price: 220, kind: "background" },
] as const;

export const DECORATION_ITEMS: readonly AccessoryDefinition[] = [
  { id: "none", name: "No decoration", icon: "✨", price: 0, kind: "decoration" },
  { id: "flower-garland", name: "Flower Garland", icon: "🌺", price: 70, kind: "decoration" },
  { id: "bunting", name: "Party Bunting", icon: "🎏", price: 60, kind: "decoration" },
  { id: "star-lights", name: "Star Lights", icon: "⭐", price: 110, kind: "decoration" },
] as const;

export const ROOM_OBJECT_ITEMS: readonly AccessoryDefinition[] = [
  { id: "none", name: "No room object", icon: "🧺", price: 0, kind: "decoration" },
  { id: "plant", name: "Potted Plant", icon: "🪴", price: 40, kind: "decoration" },
  { id: "round-cushion", name: "Round Cushion", icon: "🍩", price: 80, kind: "decoration" },
  { id: "toy-box", name: "Toy Box", icon: "🧸", price: 100, kind: "decoration" },
  { id: "bookshelf", name: "Little Bookshelf", icon: "📚", price: 180, kind: "decoration" },
] as const;

/** Every priced item that can be bought with points (mirrors DB seed). */
export const PURCHASABLE_ITEMS: readonly AccessoryDefinition[] = [
  ...ACCESSORIES,
  ...OUTFIT_ITEMS.filter((item) => item.price > 0),
  ...BACKGROUND_ITEMS.filter((item) => item.price > 0),
  ...DECORATION_ITEMS.filter((item) => item.id !== "none" && item.price > 0),
  ...ROOM_OBJECT_ITEMS.filter((item) => item.id !== "none" && item.price > 0),
] as const;

export function itemKindById(id: string): ItemKind {
  if (OUTFIT_ITEMS.some((item) => item.id === id)) return "outfit";
  if (BACKGROUND_ITEMS.some((item) => item.id === id)) return "background";
  if (
    ACCESSORIES.some((item) => item.id === id) ||
    DECORATION_ITEMS.some((item) => item.id === id) ||
    ROOM_OBJECT_ITEMS.some((item) => item.id === id)
  ) {
    return ACCESSORIES.some((item) => item.id === id) ? "accessory" : "decoration";
  }
  return "accessory";
}

export function accessoryById(id: string): AccessoryDefinition | null {
  return PURCHASABLE_ITEMS.find((item) => item.id === id) ?? null;
}

export function outfitById(id: string): AccessoryDefinition | null {
  return OUTFIT_ITEMS.find((item) => item.id === id) ?? null;
}

export function backgroundById(id: string): AccessoryDefinition | null {
  return BACKGROUND_ITEMS.find((item) => item.id === id) ?? null;
}

export function decorationById(id: string): AccessoryDefinition | null {
  return DECORATION_ITEMS.find((item) => item.id === id) ?? null;
}

export function isOutfitId(value: unknown): value is string {
  return typeof value === "string" && outfitById(value) !== null;
}

export function isBackgroundId(value: unknown): value is string {
  return typeof value === "string" && backgroundById(value) !== null;
}

export function isDecorationId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    DECORATION_ITEMS.some((item) => item.id === value)
  );
}

export function isRoomObjectId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    ROOM_OBJECT_ITEMS.some((item) => item.id === value)
  );
}

export function roomObjectById(id: string): AccessoryDefinition | null {
  return ROOM_OBJECT_ITEMS.find((item) => item.id === id) ?? null;
}

/** Free items (price 0) need no purchase. Priced items need ownership. */
export function itemIsUnlocked(
  definition: AccessoryDefinition | null,
  ownedIds: readonly string[],
): boolean {
  if (!definition) return false;
  return definition.price === 0 || ownedIds.includes(definition.id);
}
