import {
  BOSS_FIGHT,
  BOSSES,
  type BossAttack,
  type BossDef,
  type BossId,
  type FanAttack,
  type RollAttack,
} from '../config/bosses';
import { DISPLAY } from '../config/display';
import type { EnemyId, ProjectileDef } from '../config/enemies';
import { OBSTACLES } from '../config/obstacles';
import type { ObstacleId } from '../config/obstacles';
import type { Random } from '../systems/random';

export type BossState = 'kommer' | 'väntar' | 'varnar' | 'anfaller' | 'återvänder';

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
  /** Mitten på filen eller luckan som den pågående attacken gäller. */
  laneX: number;
  /** Hur många rader, rusningar eller knivomgångar som återstår av attacken. */
  repeatsLeft: number;
  hornCount: number;
  sinceHit: number;
}

export interface BossSurroundings {
  target: { x: number; y: number };
  random: Random;
  shoot: (def: ProjectileDef, x: number, y: number, vx: number, vy: number) => void;
  addObstacle: (id: ObstacleId, x: number, rollSpeed: number) => void;
  addEnemy: (id: EnemyId, x: number) => void;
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
    laneX: DISPLAY.width / 2,
    repeatsLeft: 0,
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

function throwFan(boss: Boss, attack: FanAttack, around: BossSurroundings): void {
  const { count, spread, projectile } = attack;
  const step = spread / (count - 1);
  const shifted = boss.repeatsLeft % 2 === 0;
  const toTarget = Math.atan2(around.target.x - boss.x, around.target.y - boss.y);
  for (let i = 0; i < count; i++) {
    const degrees = i * step - spread / 2 + (shifted ? step / 2 : 0);
    const angle = toTarget + (degrees * Math.PI) / 180;
    const vx = Math.sin(angle) * projectile.speed;
    const vy = Math.cos(angle) * projectile.speed;
    around.shoot(projectile, boss.x, boss.y + boss.halfH, vx, vy);
  }
}

function callHelpers({ helpers }: FanAttack, around: BossSurroundings): void {
  const { enemy, count } = helpers;
  for (let i = 0; i < count; i++) {
    around.addEnemy(enemy, (DISPLAY.width * (i + 1)) / (count + 1));
  }
}

/** Var hindren i en rad ska ligga för att lämna en lucka runt `gapX`. */
export function rowWithGap(gapX: number, gap: number, halfW: number): number[] {
  const places: number[] = [];
  for (let x = gapX - gap / 2 - halfW; x > -halfW; x -= halfW * 2) places.push(x);
  for (let x = gapX + gap / 2 + halfW; x < DISPLAY.width + halfW; x += halfW * 2) places.push(x);
  return places;
}

function rollRow(boss: Boss, attack: RollAttack, around: BossSurroundings): void {
  const edge = attack.gap / 2 + 14;
  const shift = around.random.between(-attack.maxShift, attack.maxShift);
  boss.laneX = Math.min(DISPLAY.width - edge, Math.max(edge, boss.laneX + shift));
  const { halfW } = OBSTACLES[attack.obstacle];
  for (const x of rowWithGap(boss.laneX, attack.gap, halfW)) {
    around.addObstacle(attack.obstacle, x, attack.rollSpeed);
  }
  boss.repeatsLeft -= 1;
  boss.timer = attack.interval;
}

/** Låser attackens mål redan när varningen börjar, så att spelaren hinner undan. */
function startWarning(boss: Boss, around: BossSurroundings): void {
  const attack = currentAttack(boss);
  boss.state = 'varnar';
  boss.timer = attack.windup;
  const { edge } = BOSS_FIGHT;
  boss.laneX = Math.min(DISPLAY.width - edge, Math.max(edge, around.target.x));
  around.warn(boss);
}

/** Hur många gånger attacken upprepas, beroende på om bossen är arg. */
function repeats(boss: Boss, attack: BossAttack): number {
  const mood = isAngry(boss) ? 1 : 0;
  if (attack.type === 'solfjäder') return attack.volleys[mood];
  return attack.type === 'rusning' ? attack.rushes[mood] : attack.rows[mood];
}

function continueAttack(
  boss: Boss,
  attack: BossAttack,
  around: BossSurroundings,
  dt: number,
): void {
  if (attack.type === 'rusning') {
    boss.y += attack.speed * dt;
    if (boss.y < DISPLAY.height + boss.halfH + 20) return;
    boss.y = -boss.halfH - 20;
    boss.repeatsLeft -= 1;
    if (boss.repeatsLeft > 0) {
      startWarning(boss, around);
      return;
    }
    boss.x = DISPLAY.width / 2;
    boss.age = 0;
    boss.state = 'återvänder';
  } else if (attack.type === 'stockregn' && boss.timer <= 0) {
    if (boss.repeatsLeft > 0) rollRow(boss, attack, around);
    else rest(boss);
  } else if (attack.type === 'solfjäder' && boss.timer <= 0) {
    throwFan(boss, attack, around);
    boss.repeatsLeft -= 1;
    boss.timer = attack.volleyGap;
    if (boss.repeatsLeft > 0) return;
    if (isAngry(boss)) callHelpers(attack, around);
    rest(boss);
  }
}

function walkIn(boss: Boss, dt: number): boolean {
  boss.y = Math.min(boss.def.homeY, boss.y + BOSS_FIGHT.enterSpeed * dt);
  return boss.y >= boss.def.homeY;
}

export function updateBoss(boss: Boss, around: BossSurroundings, dt: number): void {
  const { def } = boss;
  const attack = currentAttack(boss);
  boss.timer -= dt;
  boss.sinceHit += dt;
  switch (boss.state) {
    case 'kommer':
      if (!walkIn(boss, dt)) return;
      boss.state = 'väntar';
      boss.timer = def.pause;
      return;
    case 'återvänder':
      if (walkIn(boss, dt)) rest(boss);
      return;
    case 'väntar':
      boss.age += dt;
      boss.x = swayX(boss);
      if (boss.timer > 0) return;
      boss.repeatsLeft = repeats(boss, attack);
      startWarning(boss, around);
      return;
    case 'varnar':
      if (attack.type === 'rusning') {
        // Ställer sig i filen som markeras på marken.
        boss.x += (boss.laneX - boss.x) * Math.min(1, dt * 7);
      }
      if (boss.timer > 0) return;
      boss.state = 'anfaller';
      boss.timer = 0;
      return;
    case 'anfaller':
      continueAttack(boss, attack, around, dt);
  }
}

function swayX({ age, def }: Boss): number {
  return DISPLAY.width / 2 + Math.sin(age * def.sway.speed) * def.sway.width;
}
