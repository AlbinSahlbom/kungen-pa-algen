export interface ItemDef {
  name: string;
  sprite: string;
  /** Hur länge effekten varar. Noll betyder att den verkar direkt. */
  seconds: number;
  /** Hur ofta föremålet dyker upp jämfört med de andra. */
  weight: number;
}

export const ITEMS = {
  hjarta: { name: 'Hjärta', sprite: 'hjarta', seconds: 0, weight: 3 },
  kantarell: { name: 'Kantarell', sprite: 'kantarell', seconds: 8, weight: 3 },
  mjodhorn: { name: 'Mjödhorn', sprite: 'mjodhorn', seconds: 5, weight: 2 },
  guldapple: { name: 'Guldäpple', sprite: 'guldapple', seconds: 10, weight: 2 },
} satisfies Record<string, ItemDef>;

export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];

export const ITEM_EFFECT = {
  heartHealth: 25,
  kantarellThrowFactor: 2,
  guldappleGoldFactor: 2,
  /** Chansen att en besegrad fiende tappar ett föremål. */
  dropChance: 0.13,
  halfSize: 8,
} as const;

export const COIN = {
  halfSize: 4,
  /** Fart när mynten sprids. */
  burst: 70,
  /** Hur snabbt spridningen bromsas in. */
  drag: 3,
  /** Fart när mynt dras mot spelaren. */
  pull: 260,
  /** Värdet på ett stort mynt, som används för stora belöningar. */
  bigValue: 5,
} as const;
