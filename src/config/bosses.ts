import type { EnemyId, ProjectileDef } from './enemies';
import type { ObstacleId } from './obstacles';

/** Kastar flera projektiler i en solfjäder med luckor emellan. */
export interface FanAttack {
  type: 'solfjäder';
  windup: number;
  count: number;
  /** Vinkeln mellan de yttersta projektilerna, i grader. */
  spread: number;
  /** Antal omgångar, och antal när bossen är arg. Varannan omgång går i den andras luckor. */
  volleys: readonly [calm: number, angry: number];
  volleyGap: number;
  /** Fiender som kommer till hjälp när bossen är arg. De kommer aldrig under andra attacker. */
  helpers: { enemy: EnemyId; count: number };
  projectile: ProjectileDef;
}

/** Märker ut en fil på marken och rusar sedan längs den. */
export interface RushAttack {
  type: 'rusning';
  windup: number;
  speed: number;
  /** Antal rusningar i rad, och antal när bossen är arg. Varje rusning har en egen varning. */
  rushes: readonly [calm: number, angry: number];
}

/** Släpper rader av rullande hinder med en lucka i varje rad. */
export interface RollAttack {
  type: 'stockregn';
  windup: number;
  obstacle: ObstacleId;
  rows: readonly [calm: number, angry: number];
  interval: number;
  rollSpeed: number;
  /** Luckans bredd, och hur långt den som mest flyttar sig mellan två rader. */
  gap: number;
  maxShift: number;
}

export type BossAttack = FanAttack | RushAttack | RollAttack;

export interface BossDef {
  name: string;
  sprite: string;
  health: number;
  halfW: number;
  halfH: number;
  gold: number;
  /** Höjden på skärmen där bossen står mellan attackerna. */
  homeY: number;
  /** Hur långt och hur fort bossen rör sig i sidled. */
  sway: { width: number; speed: number };
  /** Paus mellan attacker, och samma paus när bossen har mindre än halva hälsan kvar. */
  pause: number;
  pauseWhenAngry: number;
  attacks: readonly BossAttack[];
}

export const BOSSES = {
  rovarhovdingen: {
    name: 'Rövarhövdingen',
    sprite: 'rovarhovding',
    health: 2400,
    halfW: 18,
    halfH: 18,
    gold: 60,
    homeY: 84,
    sway: { width: 62, speed: 0.9 },
    pause: 0.9,
    pauseWhenAngry: 0.45,
    attacks: [
      {
        type: 'solfjäder',
        windup: 0.8,
        count: 5,
        spread: 84,
        volleys: [1, 2],
        volleyGap: 0.55,
        helpers: { enemy: 'varg', count: 3 },
        projectile: { sprite: 'kniv', speed: 140, halfW: 3, halfH: 4 },
      },
      { type: 'rusning', windup: 1, speed: 330, rushes: [1, 2] },
      {
        type: 'stockregn',
        windup: 0.9,
        obstacle: 'stock',
        rows: [3, 5],
        interval: 1.25,
        rollSpeed: 75,
        gap: 74,
        maxShift: 80,
      },
    ],
  },
} satisfies Record<string, BossDef>;

export type BossId = keyof typeof BOSSES;

export const BOSS_FIGHT = {
  /** Tid för varningen innan bossen kommer in. */
  introTime: 2,
  enterSpeed: 70,
  /** Kortaste tid mellan träffblinkningar, så att bossen inte blinkar oavbrutet. */
  flashGap: 0.35,
  /** Så långt från kanterna hålls bossen under en rusning. */
  edge: 34,
  /** Tid att plocka guld efter segern. */
  victoryTime: 3.2,
  /** Under den här andelen hälsa blir bossen arg. */
  angryBelow: 0.7,
  /** Hälsa som fylls på mellan banor, som andel av max. */
  healBetweenLevels: 0.3,
} as const;
