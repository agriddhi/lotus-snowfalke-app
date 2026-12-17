/**
 * Accessory catalogue — single source mirrored by the migration seed
 * (20261216000005_phase3_accessories.sql). Prices are internal points
 * only: never purchasable with real money, never cash-convertible.
 * Owned accessories are worn by the pet (displayed all at once);
 * there is no separate equip state in this increment.
 */
export type AccessoryDefinition = {
  id: string;
  name: string;
  icon: string;
  price: number;
};

export const ACCESSORIES: readonly AccessoryDefinition[] = [
  { id: "star-clip", name: "Star Clip", icon: "⭐", price: 50 },
  { id: "bow", name: "Pink Bow", icon: "🎀", price: 80 },
  { id: "scarf", name: "Cozy Scarf", icon: "🧣", price: 120 },
  { id: "crown", name: "Tiny Crown", icon: "👑", price: 250 },
] as const;

export function accessoryById(id: string): AccessoryDefinition | null {
  return ACCESSORIES.find((accessory) => accessory.id === id) ?? null;
}
