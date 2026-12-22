import { SHOT } from '../config/balance';
import { DISPLAY } from '../config/display';
import { THROW_PATTERNS } from '../config/throwing';
import { Pool, type Pooled } from '../systems/pool';

export interface Projectile extends Pooled {
  x: number;
  y: number;
  vx: number;
  vy: number;
  halfW: number;
  halfH: number;
  damage: number;
  sprite: string;
  upright: boolean;
}

export function createProjectilePool(): Pool<Projectile> {
  return new Pool(() => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    halfW: 0,
    halfH: 0,
    damage: 0,
    sprite: '',
    upright: false,
  }));
}

/** Kastar en omgång spiror enligt mönstret. */
export function throwSpiror(
  pool: Pool<Projectile>,
  x: number,
  y: number,
  pattern: number,
  damage: number,
): void {
  for (const { angle, offsetX } of THROW_PATTERNS[pattern]?.spiror ?? []) {
    const radians = (angle * Math.PI) / 180;
    const shot = pool.take();
    shot.x = x + offsetX;
    shot.y = y + SHOT.offsetY;
    shot.vx = Math.sin(radians) * SHOT.speed;
    shot.vy = -Math.cos(radians) * SHOT.speed;
    shot.halfW = SHOT.halfW;
    shot.halfH = SHOT.halfH;
    shot.damage = damage;
    shot.sprite = 'spira';
    shot.upright = false;
  }
}

export function moveProjectiles(pool: Pool<Projectile>, dt: number): void {
  const margin = 20;
  pool.each((shot) => {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    const outside =
      shot.y < -margin ||
      shot.y > DISPLAY.height + margin ||
      shot.x < -margin ||
      shot.x > DISPLAY.width + margin;
    if (outside) shot.active = false;
  });
}
