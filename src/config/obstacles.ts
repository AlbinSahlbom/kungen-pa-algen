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
  isblock: { name: 'Isblock', sprite: 'isblock', halfW: 14, halfH: 10, gold: 7 },
  frusenstock: { name: 'Frusen stock', sprite: 'frusenstock', halfW: 27, halfH: 7, gold: 9 },
} satisfies Record<string, ObstacleDef>;

export type ObstacleId = keyof typeof OBSTACLES;
