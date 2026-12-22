import { BOSS_FIGHT, BOSSES, type BossAttack, type BossDef, type BossId } from '../config/bosses';
import { DISPLAY } from '../config/display';
import type { ProjectileDef } from '../config/enemies';
import type { Random } from '../systems/random';

export type BossState = 'kommer' | 'väntar' | 'varnar';

export interface Boss {
  def: BossDef;
  x: number;
  y: number;
  halfW: number;
  halfH: number;
  health: number;
  state: BossState;
  timer: number;
  age: number;
  attackIndex: number;
  hornCount: number;
  sinceHit: number;
}

export interface BossSurroundings {
  target: { x: number; y: number };
  random: Random;
  shoot: (def: ProjectileDef, x: number, y: number, vx: number, vy: number) => void;
  warn: (boss: Boss) => void;
}

export function createBoss(id: BossId): Boss {
  const def: BossDef = BOSSES[id];
  return {
    def,
    x: DISPLAY.width / 2,
    y: -def.halfH - 20,
    halfW: def.halfW,
    halfH: def.halfH,
    health: def.health,
    state: 'kommer',
    timer: 0,
    age: 0,
    attackIndex: 0,
    hornCount: 0,
    sinceHit: 10,
  };
}

export function isAngry(boss: Boss): boolean {
  return boss.health < boss.def.health * BOSS_FIGHT.angryBelow;
}

/** Bossen kan inte skadas medan den är på väg in. */
export function isVulnerable(boss: Boss): boolean {
  return boss.state !== 'kommer';
}

export function currentAttack(boss: Boss): BossAttack {
  const attack = boss.def.attacks[boss.attackIndex % boss.def.attacks.length];
  if (!attack) throw new Error(`${boss.def.name} saknar attacker.`);
  return attack;
}

function rest(boss: Boss): void {
  boss.state = 'väntar';
  boss.timer = isAngry(boss) ? boss.def.pauseWhenAngry : boss.def.pause;
  boss.attackIndex += 1;
}

function perform(boss: Boss, attack: BossAttack, around: BossSurroundings): void {
  const { count, spread, projectile } = attack;
  const toTarget = Math.atan2(around.target.x - boss.x, around.target.y - boss.y);
  for (let i = 0; i < count; i++) {
    const angle = toTarget + ((i / (count - 1) - 0.5) * spread * Math.PI) / 180;
    const vx = Math.sin(angle) * projectile.speed;
    const vy = Math.cos(angle) * projectile.speed;
    around.shoot(projectile, boss.x, boss.y + boss.halfH, vx, vy);
  }
  rest(boss);
}

export function updateBoss(boss: Boss, around: BossSurroundings, dt: number): void {
  const { def } = boss;
  boss.timer -= dt;
  boss.sinceHit += dt;
  if (boss.state === 'kommer') {
    boss.y = Math.min(def.homeY, boss.y + BOSS_FIGHT.enterSpeed * dt);
    if (boss.y < def.homeY) return;
    boss.state = 'väntar';
    boss.timer = def.pause;
    return;
  }
  if (boss.state === 'väntar') {
    boss.age += dt;
    boss.x = DISPLAY.width / 2 + Math.sin(boss.age * def.sway.speed) * def.sway.width;
    if (boss.timer > 0) return;
    boss.state = 'varnar';
    boss.timer = currentAttack(boss).windup;
    around.warn(boss);
    return;
  }
  if (boss.timer <= 0) perform(boss, currentAttack(boss), around);
}
