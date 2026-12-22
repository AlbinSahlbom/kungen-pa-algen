import {
  BOSS_FIGHT,
  BOSSES,
  type BeamAttack,
  type BossAttack,
  type BossDef,
  type BossId,
  type FanAttack,
  type RollAttack,
  type SpiralAttack,
  type SplashAttack,
  type SweepAttack,
} from '../config/bosses';
import { PLAYER } from '../config/balance';
import { DISPLAY } from '../config/display';
import type { ProjectileDef, SplashDef } from '../config/enemies';
import { OBSTACLES } from '../config/obstacles';
import type { ObstacleId } from '../config/obstacles';
import type { Box } from '../systems/collision';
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
  /** Virvelns vinkel, i grader. */
  spin: number;
  /** Höjderna som svepet gäller. */
  bands: number[];
  /** Var strålen stannar, och hållet som den glider åt. */
  laneEnd: number;
  direction: 1 | -1;
  hornCount: number;
  sinceHit: number;
}

export interface BossSurroundings {
  target: { x: number; y: number };
  random: Random;
  shoot: (def: ProjectileDef, x: number, y: number, vx: number, vy: number) => void;
  throwSplash: (def: SplashDef, from: { x: number; y: number }, x: number, y: number) => void;
  addObstacle: (id: ObstacleId, x: number, rollSpeed: number) => void;
  /** Sant så länge andra fiender är kvar på skärmen. */
  enemiesLeft: () => boolean;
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
    spin: 0,
    bands: [],
    laneEnd: 0,
    direction: 1,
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
  const { spread, projectile } = attack;
  const count = attack.count[isAngry(boss) ? 1 : 0];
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
}

/** En gryta mot spelaren och resten utspridda, så att det alltid finns fri mark emellan. */
function throwSplashes(boss: Boss, attack: SplashAttack, around: BossSurroundings): void {
  const { left, right, top, bottom } = PLAYER.area;
  const spots = [{ x: around.target.x, y: around.target.y }];
  const wanted = attack.spots[isAngry(boss) ? 1 : 0];
  for (let tries = 0; spots.length < wanted && tries < 40; tries++) {
    const x = around.random.between(left, right);
    const y = around.random.between(top + 20, bottom);
    const apart = attack.splash.radius * 2 + PLAYER.hit.halfH * 2 + 8;
    if (spots.every((spot) => Math.hypot(spot.x - x, spot.y - y) >= apart)) spots.push({ x, y });
  }
  for (const { x, y } of spots) around.throwSplash(attack.splash, boss, x, y);
}

function spiral(boss: Boss, attack: SpiralAttack, around: BossSurroundings): void {
  const arms = attack.arms[isAngry(boss) ? 1 : 0];
  // Vartannat varv vrider sig åt andra hållet.
  const direction = Math.floor(boss.attackIndex / boss.def.attacks.length) % 2 === 0 ? 1 : -1;
  boss.spin += attack.turn * attack.every * direction;
  for (let arm = 0; arm < arms; arm++) {
    const angle = ((boss.spin + (arm * 360) / arms) * Math.PI) / 180;
    const { speed } = attack.projectile;
    around.shoot(
      attack.projectile,
      boss.x,
      boss.y,
      Math.sin(angle) * speed,
      Math.cos(angle) * speed,
    );
  }
}

/** Väljer höjder med så mycket plats emellan att älgen alltid får rum. */
function chooseBands(boss: Boss, attack: SweepAttack, around: BossSurroundings): number[] {
  const { top, bottom } = PLAYER.area;
  const first = Math.min(bottom, Math.max(top, around.target.y));
  const wanted = attack.bands[isAngry(boss) ? 1 : 0];
  if (wanted < 2) return [first];
  const apart = attack.halfH * 2 + PLAYER.hit.halfH * 2 + 26;
  const below = first + apart <= bottom;
  const above = first - apart >= top;
  const down = below && (!above || around.random.chance(0.5));
  return [first, first + (down ? apart : -apart)];
}

/** Ytor där bossens pågående attack skadar just nu, utöver bossen själv. */
export function dangerZones(boss: Boss): Box[] {
  return boss.state === 'anfaller' ? zones(boss) : [];
}

/** Ytor som ska markeras på marken innan attacken kommer. */
export function warningZones(boss: Boss): Box[] {
  return boss.state === 'varnar' ? zones(boss) : [];
}

function zones(boss: Boss): Box[] {
  const attack = currentAttack(boss);
  if (attack.type === 'stråle') {
    const top = boss.y + boss.halfH;
    const halfH = (DISPLAY.height - top) / 2;
    return [{ x: boss.laneX, y: top + halfH, halfW: attack.halfW, halfH }];
  }
  if (attack.type !== 'svep') return [];
  const halfW = DISPLAY.width / 2;
  return boss.bands.map((y) => ({ x: halfW, y, halfW, halfH: attack.halfH }));
}

/** Strålen börjar vid spelaren och glider åt den sida där det finns mest plats. */
function aimBeam(boss: Boss, { halfW, safe }: BeamAttack, around: BossSurroundings): void {
  const { left, right } = PLAYER.area;
  boss.laneX = Math.min(right, Math.max(left, around.target.x));
  boss.direction = boss.laneX < (left + right) / 2 ? 1 : -1;
  const behind = boss.direction === 1 ? boss.laneX - left : right - boss.laneX;
  const strip = halfW + (behind < safe.wide ? safe.wide : safe.narrow);
  boss.laneEnd = boss.direction === 1 ? right - strip : left + strip;
}

/** Låser attackens mål redan när varningen börjar, så att spelaren hinner undan. */
function startWarning(boss: Boss, around: BossSurroundings): void {
  const attack = currentAttack(boss);
  boss.state = 'varnar';
  boss.timer = attack.windup;
  const { edge } = BOSS_FIGHT;
  boss.laneX = Math.min(DISPLAY.width - edge, Math.max(edge, around.target.x));
  if (attack.type === 'stråle') aimBeam(boss, attack, around);
  if (attack.type === 'svep') boss.bands = chooseBands(boss, attack, around);
  around.warn(boss);
}

/** Hur många gånger attacken upprepas, beroende på om bossen är arg. */
function repeats(boss: Boss, attack: BossAttack): number {
  const mood = isAngry(boss) ? 1 : 0;
  switch (attack.type) {
    case 'solfjäder':
      return attack.volleys[mood];
    case 'rusning':
      return attack.rushes[mood];
    case 'stockregn':
      return attack.rows[mood];
    case 'grytkast':
      return attack.rounds[mood];
    case 'virvel':
      return attack.ticks[mood];
    case 'svep':
      return attack.sweeps[mood];
    case 'stråle':
      return attack.beams[mood];
  }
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
    return;
  }
  if (attack.type === 'stråle') {
    boss.laneX += attack.speed[isAngry(boss) ? 1 : 0] * boss.direction * dt;
    boss.x = boss.laneX;
    if ((boss.laneEnd - boss.laneX) * boss.direction > 0) return;
    boss.repeatsLeft -= 1;
    if (boss.repeatsLeft > 0) startWarning(boss, around);
    else rest(boss);
    return;
  }
  if (boss.timer > 0) return;
  if (attack.type === 'svep') {
    boss.repeatsLeft -= 1;
    if (boss.repeatsLeft > 0) startWarning(boss, around);
    else rest(boss);
    return;
  }
  if (boss.repeatsLeft <= 0) {
    rest(boss);
    return;
  }
  switch (attack.type) {
    case 'stockregn':
      rollRow(boss, attack, around);
      boss.timer = attack.interval;
      break;
    case 'solfjäder':
      throwFan(boss, attack, around);
      // Efter sista omgången väntar bossen inte extra länge.
      boss.timer = boss.repeatsLeft > 1 ? attack.volleyGap : 0;
      break;
    case 'grytkast':
      throwSplashes(boss, attack, around);
      boss.timer = attack.interval;
      break;
    case 'virvel':
      spiral(boss, attack, around);
      boss.timer = attack.every;
  }
  boss.repeatsLeft -= 1;
}

function walkIn(boss: Boss, dt: number): boolean {
  boss.y = Math.min(boss.def.homeY, boss.y + BOSS_FIGHT.enterSpeed * dt);
  return boss.y >= boss.def.homeY;
}

export function updateBoss(boss: Boss, around: BossSurroundings, dt: number): void {
  const attack = currentAttack(boss);
  boss.timer -= dt;
  boss.sinceHit += dt;
  switch (boss.state) {
    case 'kommer':
      if (!walkIn(boss, dt)) return;
      boss.state = 'väntar';
      boss.timer = BOSS_FIGHT.firstPause;
      return;
    case 'återvänder':
      if (walkIn(boss, dt)) rest(boss);
      return;
    case 'väntar':
      boss.age += dt;
      boss.x += (swayX(boss) - boss.x) * Math.min(1, dt * 6);
      // Attackerar inte samtidigt som andra fiender, så att det alltid finns en säker väg.
      if (boss.timer > 0 || around.enemiesLeft()) return;
      boss.repeatsLeft = repeats(boss, attack);
      startWarning(boss, around);
      return;
    case 'varnar':
      if (attack.type === 'rusning' || attack.type === 'stråle') {
        // Ställer sig i filen som markeras på marken.
        boss.x += (boss.laneX - boss.x) * Math.min(1, dt * 7);
      }
      if (boss.timer > 0) return;
      boss.state = 'anfaller';
      boss.timer = attack.type === 'svep' ? attack.strike : 0;
      return;
    case 'anfaller':
      continueAttack(boss, attack, around, dt);
  }
}

function swayX({ age, def }: Boss): number {
  return DISPLAY.width / 2 + Math.sin(age * def.sway.speed) * def.sway.width;
}
