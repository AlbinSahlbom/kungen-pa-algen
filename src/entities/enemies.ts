import { DISPLAY } from '../config/display';
import {
  ENEMIES,
  type Behaviour,
  type ChargeBehaviour,
  type ChaseBehaviour,
  type DiverBehaviour,
  type EnemyDef,
  type EnemyId,
  type LeapBehaviour,
  type LobberBehaviour,
  type ProjectileDef,
  type ShooterBehaviour,
  type SplashDef,
} from '../config/enemies';
import { Pool, type Pooled } from '../systems/pool';
import type { Random } from '../systems/random';

export type EnemyState = 'framåt' | 'väntar' | 'varnar' | 'anfaller' | 'lämnar' | 'gömd';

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
  throwSplash: (def: SplashDef, from: { x: number; y: number }, x: number, y: number) => void;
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

/** Under ytan kan fienden varken skada eller skadas. */
export function isHidden({ state }: Enemy): boolean {
  return state === 'gömd';
}

function stopRange(behaviour: Behaviour): readonly [number, number] {
  switch (behaviour.type) {
    case 'skytt':
    case 'kastare':
      return behaviour.stopY;
    case 'dyker':
    case 'hoppar':
      return behaviour.riseY;
    default:
      return behaviour.attackY;
  }
}

/** Hur många gånger fienden anfaller innan den ger sig av. */
function attacksIn(behaviour: Behaviour): number {
  switch (behaviour.type) {
    case 'skytt':
      return behaviour.shots;
    case 'kastare':
      return behaviour.throws;
    case 'dyker':
      return behaviour.dives;
    case 'hoppar':
      return behaviour.leaps;
    default:
      return 1;
  }
}

export function spawnEnemy(pool: Pool<Enemy>, id: EnemyId, x: number, random: Random): Enemy {
  const def: EnemyDef = ENEMIES[id];
  const { behaviour } = def;
  const [minY, maxY] = stopRange(behaviour);
  const diver = 'hidden' in behaviour ? behaviour : null;
  const targetY = random.between(minY, maxY);
  return Object.assign(pool.take(), {
    id,
    def,
    x,
    y: diver ? targetY : -def.halfH - 8,
    vx: 0,
    vy: 'speed' in behaviour ? behaviour.speed : 0,
    halfW: def.halfW,
    halfH: def.halfH,
    health: def.health,
    state: diver ? 'gömd' : 'framåt',
    timer: diver ? diver.hidden : 0,
    age: random.between(0, 6),
    homeX: x,
    targetY,
    shotsLeft: attacksIn(behaviour),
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

/** På väg in på skärmen. Då kan spiror inte träffa, så att fienden alltid hinner agera. */
export function isEntering({ state }: Enemy): boolean {
  return state === 'framåt';
}

/** Hastighet i sidled bort från platsen rakt framför spelaren, där spirorna kommer. */
function away(enemy: Enemy, around: EnemySurroundings, speed: number): number {
  const edge = 44;
  if (enemy.x < edge) return speed;
  if (enemy.x > DISPLAY.width - edge) return -speed;
  return enemy.x < around.target.x ? -speed : speed;
}

function charge(enemy: Enemy, act: ChargeBehaviour, around: EnemySurroundings): void {
  if (enemy.state === 'framåt') {
    enemy.vy = act.speed;
    enemy.vx = Math.cos(enemy.age * 3) * act.sway * 3;
    if (enemy.y < enemy.targetY) return;
    enemy.state = 'varnar';
    enemy.timer = act.windup;
    enemy.vx = away(enemy, around, act.dodge);
    enemy.vy = 0;
    // Målet låses redan nu, så att spelaren hinner flytta sig.
    enemy.homeX = around.target.x;
    enemy.targetY = Math.max(around.target.y, enemy.y + 60);
    around.warn(enemy);
  } else if (enemy.state === 'varnar' && enemy.timer <= 0) {
    enemy.state = 'anfaller';
    Object.assign(enemy, aim(enemy, { x: enemy.homeX, y: enemy.targetY }, act.lungeSpeed));
  }
}

function shooter(
  enemy: Enemy,
  act: ShooterBehaviour | LobberBehaviour,
  around: EnemySurroundings,
): void {
  if (enemy.state === 'framåt') {
    if (enemy.y < enemy.targetY) return;
    enemy.state = 'väntar';
    enemy.timer = 0;
    enemy.vy = 0;
  } else if (enemy.state === 'väntar' && enemy.timer <= 0) {
    enemy.state = 'varnar';
    enemy.timer = act.windup;
    enemy.vx = away(enemy, around, act.dodge);
    around.warn(enemy);
  } else if (enemy.state === 'varnar' && enemy.timer <= 0) {
    if (act.type === 'kastare') {
      around.throwSplash(act.splash, enemy, around.target.x, around.target.y);
    } else {
      const { vx, vy } = aim(enemy, around.target, act.projectile.speed);
      around.shoot(act.projectile, enemy.x, enemy.y + enemy.halfH, vx, vy);
    }
    enemy.shotsLeft -= 1;
    if (enemy.shotsLeft > 0) {
      enemy.state = 'väntar';
      enemy.timer = act.pause;
      enemy.vx = away(enemy, around, act.strafeSpeed);
    } else {
      enemy.state = 'lämnar';
      enemy.vx = act.speed * (enemy.x < DISPLAY.width / 2 ? -1 : 1);
      enemy.vy = act.speed;
    }
  }
}

function chase(enemy: Enemy, act: ChaseBehaviour, around: EnemySurroundings, dt: number): void {
  if (enemy.state === 'framåt') {
    enemy.vy = act.speed;
    enemy.vx = Math.cos(enemy.age * 2.4) * act.sway * 2.4;
    if (enemy.y < enemy.targetY) return;
    enemy.state = 'varnar';
    enemy.timer = act.windup;
    enemy.vx = away(enemy, around, act.dodge);
    enemy.vy = 0;
    around.warn(enemy);
  } else if (enemy.state === 'varnar' && enemy.timer <= 0) {
    enemy.state = 'anfaller';
    enemy.timer = act.seconds;
  } else if (enemy.state === 'anfaller') {
    const wanted = aim(enemy, around.target, act.chaseSpeed);
    const change = Math.hypot(wanted.vx - enemy.vx, wanted.vy - enemy.vy);
    const part = change > 0 ? Math.min(1, (act.turn * dt) / change) : 0;
    enemy.vx += (wanted.vx - enemy.vx) * part;
    enemy.vy += (wanted.vy - enemy.vy) * part;
    if (enemy.timer > 0) return;
    enemy.state = 'lämnar';
    enemy.vx = enemy.x < DISPLAY.width / 2 ? -act.speed : act.speed;
    enemy.vy = -act.speed;
  }
}

function dive(enemy: Enemy, act: DiverBehaviour, around: EnemySurroundings): void {
  if (enemy.timer > 0) return;
  if (enemy.state === 'gömd') {
    if (enemy.shotsLeft <= 0) {
      enemy.active = false;
      return;
    }
    enemy.state = 'varnar';
    enemy.timer = act.windup;
    around.warn(enemy);
  } else if (enemy.state === 'varnar') {
    const angle = Math.atan2(around.target.x - enemy.x, around.target.y - enemy.y);
    for (let i = 0; i < act.count; i++) {
      const turn = ((i / (act.count - 1) - 0.5) * act.spread * Math.PI) / 180;
      const { speed } = act.projectile;
      const vx = Math.sin(angle + turn) * speed;
      const vy = Math.cos(angle + turn) * speed;
      around.shoot(act.projectile, enemy.x, enemy.y + enemy.halfH, vx, vy);
    }
    enemy.shotsLeft -= 1;
    enemy.state = 'väntar';
    enemy.timer = act.exposed;
  } else {
    enemy.state = 'gömd';
    enemy.timer = act.hidden;
    enemy.x += around.random.between(-act.reach, act.reach);
    enemy.y = around.random.between(...act.riseY);
  }
}

function leap(enemy: Enemy, act: LeapBehaviour, around: EnemySurroundings): void {
  if (enemy.state === 'anfaller') {
    if (enemy.y < enemy.targetY) return;
    enemy.vx = 0;
    enemy.vy = 0;
    enemy.state = 'gömd';
    enemy.timer = act.hidden;
    enemy.x += around.random.between(-act.reach, act.reach);
    enemy.y = around.random.between(...act.riseY);
    return;
  }
  if (enemy.timer > 0) return;
  if (enemy.state === 'gömd') {
    if (enemy.shotsLeft <= 0) {
      enemy.active = false;
      return;
    }
    enemy.state = 'varnar';
    enemy.timer = act.windup;
    enemy.homeX = around.target.x;
    enemy.targetY = Math.max(around.target.y, enemy.y + 60);
    around.warn(enemy);
  } else {
    enemy.state = 'anfaller';
    enemy.shotsLeft -= 1;
    Object.assign(enemy, aim(enemy, { x: enemy.homeX, y: enemy.targetY }, act.leapSpeed));
    // Landar en bit bakom platsen där spelaren stod.
    enemy.targetY += 34;
  }
}

function think(enemy: Enemy, act: Behaviour, around: EnemySurroundings, dt: number): void {
  if (act.type === 'anfall') charge(enemy, act, around);
  else if (act.type === 'skytt' || act.type === 'kastare') shooter(enemy, act, around);
  else if (act.type === 'förföljer') chase(enemy, act, around, dt);
  else if (act.type === 'hoppar') leap(enemy, act, around);
  else dive(enemy, act, around);
}

export function updateEnemies(pool: Pool<Enemy>, around: EnemySurroundings, dt: number): void {
  const edge = 32;
  pool.each((enemy) => {
    enemy.age += dt;
    enemy.timer -= dt;
    enemy.sinceHit += dt;
    think(enemy, enemy.def.behaviour, around, dt);
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
    const free = enemy.state === 'anfaller' || enemy.state === 'lämnar';
    if (!free) enemy.x = Math.min(DISPLAY.width - edge, Math.max(edge, enemy.x));
    const gone =
      (enemy.state === 'lämnar' && enemy.y < -30) ||
      enemy.y > DISPLAY.height + 30 ||
      enemy.x < -30 ||
      enemy.x > DISPLAY.width + 30;
    if (gone) enemy.active = false;
  });
}
