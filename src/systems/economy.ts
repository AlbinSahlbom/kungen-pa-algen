import { SCROLL } from '../config/balance';
import type { Records, SaveData } from '../platform/saveData';
import type { World } from './world';

/** Det som resultatskärmen visar. */
export interface RoundResult {
  /** Meter. */
  distance: number;
  kills: number;
  gold: number;
  won: boolean;
}

export function resultOf(world: World): RoundResult {
  return {
    distance: Math.floor(world.scrolled / SCROLL.pixelsPerMeter),
    kills: world.kills,
    gold: Math.floor(world.gold),
    won: world.won,
  };
}

/** Lägger rundans guld och rekord till sparad data. Ger vilka rekord som slogs. */
export function applyRound(save: SaveData, result: RoundResult): (keyof Records)[] {
  save.gold += result.gold;
  const beaten = (['distance', 'kills', 'gold'] as const).filter(
    (key) => result[key] > save.records[key],
  );
  for (const key of beaten) save.records[key] = result[key];
  return beaten;
}
