import type { SplashDef } from '../config/enemies';
import { Pool, type Pooled } from '../systems/pool';

/** Något som är på väg genom luften mot en markerad plats på marken. */
export interface Splash extends Pooled {
  fromX: number;
  fromY: number;
  x: number;
  y: number;
  radius: number;
  /** Tid kvar tills det landar, och hela tiden i luften. */
  left: number;
  flight: number;
  sprite: string;
  leaves: SplashDef['leaves'] | null;
}

export function createSplashPool(): Pool<Splash> {
  return new Pool(() => ({
    active: false,
    fromX: 0,
    fromY: 0,
    x: 0,
    y: 0,
    radius: 0,
    left: 0,
    flight: 1,
    sprite: '',
    leaves: null,
  }));
}

/** Markeringen följer marken. Ger dem som landade i det här steget. */
export function moveSplashes(pool: Pool<Splash>, scrollSpeed: number, dt: number): Splash[] {
  const landed: Splash[] = [];
  pool.each((splash) => {
    splash.y += scrollSpeed * dt;
    splash.left -= dt;
    if (splash.left > 0) return;
    splash.active = false;
    landed.push(splash);
  });
  return landed;
}
