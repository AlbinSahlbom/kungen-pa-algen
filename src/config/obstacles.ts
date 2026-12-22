export interface ObstacleDef {
  name: string;
  sprite: string;
  halfW: number;
  halfH: number;
  gold: number;
}

/** Alla hinder krossas av hornstöten och ger då guld. */
export const OBSTACLES = {
  stock: { name: 'Stock', sprite: 'stock', halfW: 28, halfH: 6, gold: 5 },
  stubbe: { name: 'Stubbe', sprite: 'stubbe', halfW: 9, halfH: 8, gold: 3 },
  bjork: { name: 'Fallen björk', sprite: 'bjork', halfW: 27, halfH: 6, gold: 6 },
  rotvalta: { name: 'Rotvälta', sprite: 'rotvalta', halfW: 11, halfH: 9, gold: 4 },
  forssten: { name: 'Sten i forsen', sprite: 'forssten', halfW: 14, halfH: 9, gold: 6 },
  flotte: { name: 'Timmerflotte', sprite: 'flotte', halfW: 27, halfH: 8, gold: 9 },
} satisfies Record<string, ObstacleDef>;

export type ObstacleId = keyof typeof OBSTACLES;
