import { DISPLAY } from '../config/display';
import { HOLE, type HoleSize } from '../config/ice';
import { insideOval } from '../systems/collision';
import { Pool, type Pooled } from '../systems/pool';

export interface Hole extends Pooled {
  size: HoleSize;
  x: number;
  y: number;
  /** Innan isen har brustit är det bara sprickor, och de är ofarliga. */
  open: boolean;
}

export function createHolePool(): Pool<Hole> {
  return new Pool(() => ({ active: false, size: 'stor', x: 0, y: 0, open: false }));
}

/** Sprickor i isen högst upp på skärmen. */
export function spawnCrack(pool: Pool<Hole>, size: HoleSize, x: number): Hole {
  const y = -HOLE.sizes[size].halfH - 2;
  return Object.assign(pool.take(), { size, x, y, open: false });
}

/** En vak som redan är öppen, till exempel där en istapp har slagit ner. */
export function spawnHole(pool: Pool<Hole>, size: HoleSize, x: number, y: number): void {
  Object.assign(pool.take(), { size, x, y, open: true });
}

/** Vakarna följer med isen. Ger dem som öppnades i det här steget. */
export function moveHoles(pool: Pool<Hole>, scrollSpeed: number, dt: number): Hole[] {
  const opened: Hole[] = [];
  pool.each((hole) => {
    hole.y += scrollSpeed * dt;
    if (hole.y > DISPLAY.height + 20) hole.active = false;
    if (hole.open || hole.y < HOLE.openY) return;
    hole.open = true;
    opened.push(hole);
  });
  return opened;
}

/** Sant om punkten ligger i någon öppen vak. */
export function isInHole(pool: Pool<Hole>, x: number, y: number): boolean {
  return pool.items.some((hole) => {
    return hole.active && hole.open && insideOval({ ...hole, ...HOLE.sizes[hole.size] }, x, y);
  });
}
