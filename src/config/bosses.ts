import type { ProjectileDef } from './enemies';

/** Kastar flera projektiler i en solfjäder med luckor emellan. */
export interface FanAttack {
  type: 'solfjäder';
  windup: number;
  count: number;
  /** Vinkeln mellan de yttersta projektilerna, i grader. */
  spread: number;
  projectile: ProjectileDef;
}

export type BossAttack = FanAttack;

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
    health: 700,
    halfW: 18,
    halfH: 18,
    gold: 60,
    homeY: 84,
    sway: { width: 62, speed: 0.9 },
    pause: 1.3,
    pauseWhenAngry: 0.8,
    attacks: [
      {
        type: 'solfjäder',
        windup: 0.8,
        count: 5,
        spread: 84,
        projectile: { sprite: 'kniv', speed: 125, halfW: 3, halfH: 4 },
      },
    ],
  },
} satisfies Record<string, BossDef>;

export type BossId = keyof typeof BOSSES;

export const BOSS_FIGHT = {
  /** Tid för varningen innan bossen kommer in. */
  introTime: 2,
  enterSpeed: 70,
  /** Tid att plocka guld efter segern. */
  victoryTime: 3.2,
  /** Under den här andelen hälsa blir bossen arg. */
  angryBelow: 0.5,
  /** Hälsa som fylls på mellan banor, som andel av max. */
  healBetweenLevels: 0.3,
} as const;
