import { PLAYER } from '../src/config/balance';
import { builtLevel } from '../src/config/levels';
import { HOLE } from '../src/config/ice';
import { FOG } from '../src/config/swamp';
import { THROW_PATTERNS } from '../src/config/throwing';
import {
  UPGRADE_IDS,
  noUpgrades,
  type UpgradeId,
  type UpgradeLevels,
} from '../src/config/upgrades';
import { currentAttack, dangerZones, isAngry, warningZones } from '../src/entities/boss';
import { pathAhead } from '../src/entities/enemies';
import { Random } from '../src/systems/random';
import { damagePerSpira } from '../src/systems/stats';
import { nextPrice, statsFor } from '../src/systems/upgrades';
import { World, type WorldControl } from '../src/systems/world';

/** En simulerad spelare. Siffrorna är antaganden, inte uppmätta på riktiga människor. */
export interface Skill {
  /** Hur gammal bilden av skärmen är när spelaren reagerar, i sekunder. */
  reaction: number;
  /** Hur ofta spelaren fattar nya beslut. */
  every: number;
  /** Chansen att ett hot inte uppmärksammas alls. */
  miss: number;
  /** Hur många pixlar fel spelaren siktar. */
  aimError: number;
  /** Chansen per beslut att spelaren kommer ihåg hornstöten när den behövs. */
  useHorn: number;
}

export const BEGINNER: Skill = {
  reaction: 0.32,
  every: 0.3,
  miss: 0.35,
  aimError: 14,
  useHorn: 0.25,
};
/** Inställd efter ägarens provspelning: klarade den tidigare versionen utan uppgraderingar. */
export const EXPERT: Skill = {
  reaction: 0.12,
  every: 0.07,
  miss: 0.02,
  aimError: 3,
  useHorn: 0.95,
};
export const SKILLED: Skill = {
  reaction: 0.18,
  every: 0.12,
  miss: 0.08,
  aimError: 5,
  useHorn: 0.8,
};

/** Hur stor del av skillnaden till en van spelare som en nybörjare lär sig per runda. */
const LEARNING = 0.12;

function learned(skill: Skill, rounds: number): Skill {
  const part = 1 - (1 - LEARNING) ** rounds;
  const mix = (key: keyof Skill): number => skill[key] + (SKILLED[key] - skill[key]) * part;
  return {
    reaction: mix('reaction'),
    every: mix('every'),
    miss: mix('miss'),
    aimError: mix('aimError'),
    useHorn: mix('useHorn'),
  };
}

interface Threat {
  x: number;
  y: number;
  vx: number;
  vy: number;
  halfW: number;
  halfH: number;
  /** Hinder syns länge i förväg och är lättare att lägga märke till. */
  slow?: boolean;
  /** Krokig väg, som spelaren ser utprickad på isen. */
  at?: (seconds: number) => { x: number; y: number };
}

function threatsIn(world: World): Threat[] {
  const threats: Threat[] = [];
  world.enemies.each((enemy) => {
    const { x, y, vx, vy, halfW, halfH, state, homeX, targetY, def } = enemy;
    if (state === 'gömd') return;
    if (pathAhead(enemy, 0)) {
      const copy = { ...enemy };
      const wait = state === 'varnar' ? enemy.timer : 0;
      const at = (seconds: number) => pathAhead(copy, Math.max(0, seconds - wait)) ?? copy;
      threats.push({ x, y, vx, vy, halfW, halfH, at });
      return;
    }
    const lunges = def.behaviour.type === 'anfall' || def.behaviour.type === 'hoppar';
    const speed = def.behaviour.type === 'hoppar' ? def.behaviour.leapSpeed : 160;
    if (state === 'varnar' && targetY > y && lunges) {
      // Spelaren ser varningen och räknar med ett anfall längs linjen.
      const length = Math.hypot(homeX - x, targetY - y) || 1;
      threats.push({
        x,
        y,
        vx: ((homeX - x) / length) * speed,
        vy: ((targetY - y) / length) * speed,
        halfW,
        halfH,
      });
    } else threats.push({ x, y, vx, vy, halfW, halfH });
  });
  world.enemyShots.each(({ x, y, vx, vy, halfW, halfH }) => {
    threats.push({ x, y, vx, vy, halfW, halfH });
  });
  world.obstacles.each(({ x, y, halfW, halfH, rollSpeed }) => {
    threats.push({ x, y, vx: 0, vy: world.scrollSpeed + rollSpeed, halfW, halfH, slow: true });
  });
  world.splashes.each(({ x, y, radius }) => {
    const half = radius * 0.8;
    threats.push({ x, y, vx: 0, vy: world.scrollSpeed, halfW: half, halfH: half, slow: true });
  });
  world.holes.each(({ x, y, size }) => {
    // Bara hovarna kan trampa i, så ytan flyttas upp till älgens mitt.
    const { halfW, halfH } = HOLE.sizes[size];
    const box = { halfW: halfW - PLAYER.hit.halfW, halfH: halfH + 2 - PLAYER.hit.halfH };
    const middle = y - HOLE.hoofOffsetY;
    threats.push({ x, y: middle, vx: 0, vy: world.scrollSpeed, ...box, slow: true });
  });
  const { boss } = world;
  if (boss) {
    const rushing = currentAttack(boss).type === 'rusning' && boss.state !== 'väntar';
    const { halfW, halfH } = boss;
    threats.push({
      x: rushing ? boss.laneX : boss.x,
      y: boss.y,
      vx: 0,
      vy: rushing ? 330 : 0,
      halfW,
      halfH,
    });
  }
  if (world.boss) {
    const { boss: owner } = world;
    const attack = currentAttack(owner);
    for (const { x, y, halfW, halfH } of [...warningZones(owner), ...dangerZones(owner)]) {
      const box = { x, y, vx: 0, vy: 0, halfW, halfH, slow: true };
      if (attack.type !== 'stråle') {
        threats.push(box);
        continue;
      }
      // Pilarna visar åt vilket håll strålen glider och hur långt.
      const pace = attack.speed[isAngry(owner) ? 1 : 0];
      const wait = owner.state === 'varnar' ? owner.timer : 0;
      const length = Math.abs(owner.laneEnd - x);
      const { direction } = owner;
      const at = (seconds: number) => ({
        x: x + direction * Math.min(length, Math.max(0, seconds - wait) * pace),
        y,
      });
      threats.push({ ...box, at });
    }
  }
  if (world.fog < 0.5) return threats;
  // I tät dimma ser spelaren bara det som är nära.
  const { player } = world;
  const sight = (FOG.clearRadius + FOG.denseRadius) / 2;
  return threats.filter(({ x, y }) => Math.hypot(x - player.x, y - player.y) < sight);
}

class Robot {
  private readonly skill: Skill;
  private readonly random: Random;
  private readonly seen: { time: number; threats: Threat[] }[] = [];
  private time = 0;
  private nextDecision = 0;
  private goal: { x: number; y: number } = { x: PLAYER.startX, y: PLAYER.startY };
  private horn = false;

  constructor(skill: Skill, random: Random) {
    this.skill = skill;
    this.random = random;
  }

  control(world: World, dt: number): WorldControl {
    this.time += dt;
    this.seen.push({ time: this.time, threats: threatsIn(world) });
    while ((this.seen[1]?.time ?? Infinity) <= this.time - this.skill.reaction) this.seen.shift();
    this.horn = false;
    if (this.time >= this.nextDecision) {
      this.nextDecision = this.time + this.skill.every;
      this.decide(world);
    }
    const { player } = world;
    // På hal is bromsar spelaren i tid genom att räkna med att älgen glider vidare.
    const dx = this.goal.x - player.x - player.slide.x * 0.2;
    const dy = this.goal.y - player.y - player.slide.y * 0.2;
    const length = Math.hypot(dx, dy);
    const move = length < 3 ? { x: 0, y: 0 } : { x: dx / length, y: dy / length };
    return { move, drag: { x: 0, y: 0 }, horn: this.horn };
  }

  private decide(world: World): void {
    const { player } = world;
    const { area, hit } = PLAYER;
    const threats = (this.seen[0]?.threats ?? []).filter(({ slow }) => {
      return !this.random.chance(this.skill.miss * (slow ? 0.4 : 1));
    });
    let target: { x: number; y: number } | null = world.boss;
    let lowest = -Infinity;
    world.enemies.each((enemy) => {
      if (enemy.y > lowest && enemy.y < player.y - 40) {
        lowest = enemy.y;
        target = enemy;
      }
    });
    const danger = (x: number, y: number): number => {
      let sum = 0;
      for (const step of [0, 0.15, 0.3, 0.5, 0.75, 1.1, 1.5]) {
        const part = Math.min(1, step / 0.45);
        const px = player.x + (x - player.x) * part;
        const py = player.y + (y - player.y) * part;
        for (const threat of threats) {
          if (step > 1 && !threat.slow) continue;
          const there = threat.at?.(step) ?? {
            x: threat.x + threat.vx * step,
            y: threat.y + threat.vy * step,
          };
          const gapX = Math.abs(there.x - px) - threat.halfW - hit.halfW;
          const gapY = Math.abs(there.y - py) - threat.halfH - hit.halfH;
          if (gapX < 0 && gapY < 0) sum += 100;
          else if (gapX < 10 && gapY < 10) sum += 15;
        }
      }
      return sum;
    };
    let best = Infinity;
    let safest = Infinity;
    const wanted = (target as { x: number } | null)?.x ?? 120;
    // Långa kliv i höjdled behövs bara när bossen sveper tvärs över skärmen.
    const sweeping = (world.boss?.bands.length ?? 0) > 0;
    const heights = sweeping ? [0, -26, 26, -52, 52] : [0, -26, 26];
    for (const ox of [0, -18, 18, -36, 36, -54, 54]) {
      for (const oy of heights) {
        const x = Math.min(area.right, Math.max(area.left, player.x + ox));
        const y = Math.min(area.bottom, Math.max(area.top, player.y + oy));
        const risk = danger(x, y);
        let score = risk + Math.abs(x - wanted) * 0.35 + Math.abs(y - 320) * 0.12;
        world.coins.each((coin) => {
          if (Math.hypot(coin.x - x, coin.y - y) < 26) score -= 2.5 * coin.value;
        });
        world.items.each((item) => {
          if (Math.hypot(item.x - x, item.y - y) < 40) score -= 14;
        });
        safest = Math.min(safest, risk);
        if (score < best) {
          best = score;
          this.goal = { x: x + this.random.between(-1, 1) * this.skill.aimError, y };
        }
      }
    }
    if (safest >= 100 && this.random.chance(this.skill.useHorn)) this.horn = true;
  }
}

export interface Round {
  seconds: number;
  gold: number;
  /** Sant om bossen på målbanan besegrades. Då slutar simuleringen. */
  won: boolean;
  reachedBoss: boolean;
  bossSeconds: number;
}

/** Spelar en runda som börjar och slutar på samma bana. */
export function playRound(levels: UpgradeLevels, skill: Skill, seed: number, levelId = 1): Round {
  const level = builtLevel(levelId);
  if (!level) throw new Error(`Bana ${levelId} saknas.`);
  const world = new World(statsFor(levels), seed, level);
  const robot = new Robot(skill, new Random(seed * 7 + 1));
  const dt = 1 / 60;
  const round: Round = { seconds: 0, gold: 0, won: false, reachedBoss: false, bossSeconds: 0 };
  while (world.phase !== 'slut' && world.level?.id === levelId && round.seconds < 600) {
    world.update(dt, robot.control(world, dt));
    round.seconds += dt;
    if (world.takeEvents().some(({ type }) => type === 'bossDöd')) round.won = true;
    if (!world.boss) continue;
    round.reachedBoss = true;
    round.bossSeconds += dt;
  }
  round.gold = Math.floor(world.gold);
  return round;
}

/**
 * Köper slumpvis bland det billigaste, det som ger mest skada och hälsa för pengarna, eller som
 * ägaren: spira, rustning, skattkista och magnetklocka till högsta nivån före allt annat.
 */
export type Shopping = 'slumpvis' | 'smart' | 'ägaren';

const OWNERS_CHOICE: readonly UpgradeId[] = ['spira', 'rustning', 'skattkista', 'magnetklocka'];

interface Purse {
  gold: number;
  levels: UpgradeLevels;
}

function worth(levels: UpgradeLevels, id: UpgradeId): number {
  const value = (own: UpgradeLevels): number => {
    const stats = statsFor(own);
    const spiror = THROW_PATTERNS[stats.throwPattern]?.spiror.length ?? 1;
    const damage = (damagePerSpira(stats) * spiror) / stats.throwInterval;
    return Math.log(damage) + 0.8 * Math.log(stats.maxHealth) + 0.3 * Math.log(stats.speed);
  };
  return value({ ...levels, [id]: levels[id] + 1 }) - value(levels);
}

function shop(purse: Purse, how: Shopping, random: Random): void {
  for (;;) {
    const wanted = OWNERS_CHOICE.filter((id) => nextPrice(id, purse.levels) !== null);
    // Sparar hellre till något av favoriterna än köper något annat.
    const ids = how === 'ägaren' && wanted.length > 0 ? wanted : UPGRADE_IDS;
    const options = ids
      .map((id) => ({
        id,
        price: nextPrice(id, purse.levels) ?? Infinity,
      }))
      .filter(({ price }) => price <= purse.gold);
    if (how === 'smart') {
      options.sort(
        (a, b) => worth(purse.levels, b.id) / b.price - worth(purse.levels, a.id) / a.price,
      );
    } else {
      options.sort((a, b) => a.price - b.price);
    }
    const choice = options[how !== 'slumpvis' ? 0 : random.index(Math.min(5, options.length))];
    if (!choice) return;
    purse.gold -= choice.price;
    purse.levels[choice.id] += 1;
  }
}

export interface Career {
  /** Alla rundor på banan, till och med segern. */
  rounds: Round[];
  purse: Purse;
  /** Antal rundor sammanlagt, även på tidigare banor. */
  played: number;
}

/** Spelar en bana runda efter runda tills bossen är besegrad, med köp mellan rundorna. */
export function career(
  skill: Skill,
  seed: number,
  {
    levelId = 1,
    how = 'slumpvis',
    before,
  }: { levelId?: number; how?: Shopping; before?: Career } = {},
): Career {
  const random = new Random(seed + levelId * 1000);
  const purse: Purse = before
    ? { gold: before.purse.gold, levels: { ...before.purse.levels } }
    : { gold: 0, levels: noUpgrades() };
  const played = before?.played ?? 0;
  const rounds: Round[] = [];
  while (rounds.length < 15) {
    const practice = learned(skill, played + rounds.length);
    const round = playRound(purse.levels, practice, seed * 100 + rounds.length, levelId);
    rounds.push(round);
    purse.gold += round.gold;
    shop(purse, how, random);
    if (round.won) break;
  }
  return { rounds, purse, played: played + rounds.length };
}

export function median(values: number[]): number {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
}
