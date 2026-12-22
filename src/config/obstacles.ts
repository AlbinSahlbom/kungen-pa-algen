export interface ObstacleDef {
  name: string;
  sprite: string;
  halfW: number;
  halfH: number;
  gold: number;
}

/** Alla hinder krossas av hornstöten och ger då guld. */
export const OBSTACLES = {
  stock: { name: 'Stock', sprite: 'stock', halfW: 28, halfH: 6, gold: 3 },
  stubbe: { name: 'Stubbe', sprite: 'stubbe', halfW: 9, halfH: 8, gold: 2 },
} satisfies Record<string, ObstacleDef>;

export type ObstacleId = keyof typeof OBSTACLES;
