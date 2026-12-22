import { DISPLAY } from '../config/display';
import { MUD, type MudSize } from '../config/swamp';
import { Pool, type Pooled } from '../systems/pool';

export interface Mud extends Pooled {
  size: MudSize;
  x: number;
  y: number;
}

export function createMudPool(): Pool<Mud> {
  return new Pool(() => ({ active: false, size: 'stor', x: 0, y: 0 }));
}

export function spawnMud(pool: Pool<Mud>, size: MudSize, x: number, y?: number): void {
  Object.assign(pool.take(), { size, x, y: y ?? -MUD.sizes[size].halfH - 2 });
}

export function moveMud(pool: Pool<Mud>, scrollSpeed: number, dt: number): void {
  pool.each((mud) => {
    mud.y += scrollSpeed * dt;
    if (mud.y > DISPLAY.height + 20) mud.active = false;
  });
}

/** Sant om punkten ligger i någon gyttjepöl. Pölarna är ovala. */
export function isInMud(pool: Pool<Mud>, x: number, y: number): boolean {
  return pool.items.some((mud) => {
    if (!mud.active) return false;
    const { halfW, halfH } = MUD.sizes[mud.size];
    return ((x - mud.x) / halfW) ** 2 + ((y - mud.y) / halfH) ** 2 < 1;
  });
}
