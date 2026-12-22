import { DISPLAY } from '../config/display';
import {
  ENEMIES,
  type Behaviour,
  type ChargeBehaviour,
  type EnemyDef,
  type EnemyId,
  type ProjectileDef,
  type ShooterBehaviour,
} from '../config/enemies';
import { Pool, type Pooled } from '../systems/pool';
import type { Random } from '../systems/random';

export type EnemyState = 'framåt' | 'väntar' | 'varnar' | 'anfaller' | 'lämnar';

export interface Enemy extends Pooled {
  id: EnemyId;
  def: EnemyDef;
  x: number;
  y: number;
  vx: number;
  vy: number;
  halfW: number;
  halfH: number;
  health: number;
  state: EnemyState;
  /** Tid kvar i nuvarande tillstånd. */
  timer: number;
  /** Tid sedan fienden skapades, för svaj och animation. */
  age: number;
  homeX: number;
  targetY: number;
  shotsLeft: number;
  /** Vilken hornstöt som senast träffade. */
  hornCount: number;
  /** Tid sedan senaste träff, för träffblinkning. */
  sinceHit: number;
}

/** Det som ett beteende behöver veta om omvärlden. */
export interface EnemySurroundings {
  target: { x: number; y: number };
  random: Random;
  shoot: (def: ProjectileDef, x: number, y: number, vx: number, vy: number) => void;
  warn: (enemy: Enemy) => void;
}

export function createEnemyPool(): Pool<Enemy> {
  return new Pool(() => ({
    active: false,
    id: 'varg',
    def: ENEMIES.varg,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    halfW: 0,
    halfH: 0,
    health: 0,
    state: 'framåt',
    timer: 0,
    age: 0,
    homeX: 0,
    targetY: 0,
    shotsLeft: 0,
    hornCount: 0,
    sinceHit: 0,
  }));
}

export function spawnEnemy(pool: Pool<Enemy>, id: EnemyId, x: number, random: Random): Enemy {
  const def: EnemyDef = ENEMIES[id];
  const { behaviour } = def;
  const [minY, maxY] = behaviour.type === 'anfall' ? behaviour.attackY : behaviour.stopY;
  return Object.assign(pool.take(), {
    id,
    def,
    x,
    y: -def.halfH - 8,
    vx: 0,
    vy: behaviour.speed,
    halfW: def.halfW,
    halfH: def.halfH,
    health: def.health,
    state: 'framåt',
    timer: 0,
    age: random.between(0, 6),
    homeX: x,
    targetY: random.between(minY, maxY),
    shotsLeft: behaviour.type === 'skytt' ? behaviour.shots : 0,
    hornCount: 0,
    sinceHit: 10,
  } satisfies Partial<Enemy>);
}

/** Hastighet från en punkt mot en annan. */
export function aim(
  from: { x: number; y: number },
  to: { x: number; y: number },
  speed: number,
): { vx: number; vy: number } {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { vx: ((to.x - from.x) / length) * speed, vy: ((to.y - from.y) / length) * speed };
}

function charge(enemy: Enemy, act: ChargeBehaviour, around: EnemySurroundings): void {
  if (enemy.state === 'framåt') {
    enemy.vy = act.speed;
    enemy.vx = Math.cos(enemy.age * 3) * act.sway * 3;
    if (enemy.y < enemy.targetY) return;
    enemy.state = 'varnar';
    enemy.timer = act.windup;
    enemy.vx = 0;
    enemy.vy = 0;
    // Riktningen låses redan nu, så att spelaren hinner flytta sig.
    enemy.homeX = around.target.x;
    enemy.targetY = Math.max(around.target.y, enemy.y + 60);
    around.warn(enemy);
  } else if (enemy.state === 'varnar' && enemy.timer <= 0) {
    enemy.state = 'anfaller';
    Object.assign(enemy, aim(enemy, { x: enemy.homeX, y: enemy.targetY }, act.lungeSpeed));
  }
}

function shooter(enemy: Enemy, act: ShooterBehaviour, around: EnemySurroundings): void {
  if (enemy.state === 'framåt') {
    if (enemy.y < enemy.targetY) return;
    enemy.state = 'väntar';
    enemy.timer = act.pause * 0.5;
    enemy.vy = 0;
    enemy.vx = act.strafeSpeed * (enemy.x < DISPLAY.width / 2 ? 1 : -1);
  } else if (enemy.state === 'väntar' && enemy.timer <= 0) {
    enemy.state = 'varnar';
    enemy.timer = act.windup;
    enemy.vx = 0;
    around.warn(enemy);
  } else if (enemy.state === 'varnar' && enemy.timer <= 0) {
    const { vx, vy } = aim(enemy, around.target, act.projectile.speed);
    around.shoot(act.projectile, enemy.x, enemy.y + enemy.halfH, vx, vy);
    enemy.shotsLeft -= 1;
    if (enemy.shotsLeft > 0) {
      enemy.state = 'väntar';
      enemy.timer = act.pause;
      enemy.vx = act.strafeSpeed * (around.random.chance(0.5) ? 1 : -1);
    } else {
      enemy.state = 'lämnar';
      enemy.vx = act.speed * (enemy.x < DISPLAY.width / 2 ? -1 : 1);
      enemy.vy = act.speed;
    }
  }
}

function think(enemy: Enemy, act: Behaviour, around: EnemySurroundings): void {
  if (act.type === 'anfall') charge(enemy, act, around);
  else shooter(enemy, act, around);
}

export function updateEnemies(pool: Pool<Enemy>, around: EnemySurroundings, dt: number): void {
  const edge = 26;
  pool.each((enemy) => {
    enemy.age += dt;
    enemy.timer -= dt;
    enemy.sinceHit += dt;
    think(enemy, enemy.def.behaviour, around);
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
    const free = enemy.state === 'anfaller' || enemy.state === 'lämnar';
    if (!free) enemy.x = Math.min(DISPLAY.width - edge, Math.max(edge, enemy.x));
    const gone = enemy.y > DISPLAY.height + 30 || enemy.x < -30 || enemy.x > DISPLAY.width + 30;
    if (gone) enemy.active = false;
  });
}
