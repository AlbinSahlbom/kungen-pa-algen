import type { ProjectileDef } from './enemies';
import type { ObstacleId } from './obstacles';

/** Kastar flera projektiler i en solfjäder med luckor emellan. */
export interface FanAttack {
  type: 'solfjäder';
  /** Bossens bild under attacken. */
  pose: string;
  windup: number;
  /** Antal projektiler per omgång, och antal när bossen är arg. */
  count: readonly [calm: number, angry: number];
  /** Vinkeln mellan de yttersta projektilerna, i grader. */
  spread: number;
  /** Antal omgångar, och antal när bossen är arg. Varannan omgång går i den andras luckor. */
  volleys: readonly [calm: number, angry: number];
  volleyGap: number;
  projectile: ProjectileDef;
}

/** Kastar grytor mot markerade platser. Där de landar blir det gyttja. */
export interface SplashAttack {
  type: 'grytkast';
  pose: string;
  windup: number;
  rounds: readonly [calm: number, angry: number];
  /** Platser per omgång. En av dem är där spelaren står. */
  spots: readonly [calm: number, angry: number];
  interval: number;
  /** Hur länge platserna är markerade innan grytorna landar. */
  flight: number;
  radius: number;
  sprite: string;
}

/** Skickar ut projektiler i armar som vrider sig, med luckor att rida igenom. */
export interface SpiralAttack {
  type: 'virvel';
  pose: string;
  windup: number;
  arms: readonly [calm: number, angry: number];
  /** Antal gånger varje arm skjuter. */
  ticks: readonly [calm: number, angry: number];
  every: number;
  /** Vridning per sekund, i grader. */
  turn: number;
  projectile: ProjectileDef;
}

/** Märker ut en fil på marken och rusar sedan längs den. */
export interface RushAttack {
  type: 'rusning';
  pose: string;
  windup: number;
  speed: number;
  /** Antal rusningar i rad, och antal när bossen är arg. Varje rusning har en egen varning. */
  rushes: readonly [calm: number, angry: number];
}

/** Släpper rader av rullande hinder med en lucka i varje rad. */
export interface RollAttack {
  type: 'stockregn';
  pose: string;
  windup: number;
  obstacle: ObstacleId;
  rows: readonly [calm: number, angry: number];
  interval: number;
  rollSpeed: number;
  /** Luckans bredd, och hur långt den som mest flyttar sig mellan två rader. */
  gap: number;
  maxShift: number;
}

export type BossAttack = FanAttack | RushAttack | RollAttack | SplashAttack | SpiralAttack;

export interface BossDef {
  name: string;
  sprite: string;
  /** Två bilder var för att vänta och för att gå eller rusa. */
  idle: readonly [string, string];
  walk: readonly [string, string];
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
    idle: ['sta0', 'sta1'],
    walk: ['rusar0', 'rusar1'],
    health: 2800,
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
        pose: 'kastar',
        windup: 0.8,
        count: [5, 7],
        spread: 84,
        volleys: [1, 3],
        volleyGap: 0.55,
        projectile: { sprite: 'kniv', speed: 140, halfW: 3, halfH: 4 },
      },
      { type: 'rusning', pose: 'laddar', windup: 1, speed: 330, rushes: [1, 3] },
      {
        type: 'stockregn',
        pose: 'visslar',
        windup: 0.9,
        obstacle: 'stock',
        rows: [3, 5],
        interval: 1.15,
        rollSpeed: 90,
        gap: 62,
        maxShift: 80,
      },
    ],
  },
  myrkaringen: {
    name: 'Myrkäringen',
    sprite: 'myrkaring',
    idle: ['sta0', 'sta1'],
    walk: ['sta0', 'sta1'],
    health: 10000,
    halfW: 17,
    halfH: 18,
    gold: 110,
    homeY: 84,
    sway: { width: 66, speed: 0.8 },
    pause: 0.8,
    pauseWhenAngry: 0.35,
    attacks: [
      {
        type: 'grytkast',
        pose: 'kastar',
        windup: 0.7,
        rounds: [3, 4],
        spots: [4, 6],
        interval: 0.72,
        flight: 0.85,
        radius: 24,
        sprite: 'gryta',
      },
      {
        type: 'solfjäder',
        pose: 'ropar',
        windup: 0.8,
        count: [5, 7],
        spread: 84,
        volleys: [3, 4],
        volleyGap: 0.6,
        projectile: { sprite: 'groda', speed: 150, halfW: 4, halfH: 4 },
      },
      {
        type: 'virvel',
        pose: 'trollar',
        windup: 0.9,
        arms: [3, 4],
        ticks: [16, 26],
        every: 0.24,
        turn: 58,
        projectile: { sprite: 'blossgnista', speed: 108, halfW: 3, halfH: 3 },
      },
    ],
  },
} satisfies Record<string, BossDef>;

export type BossId = keyof typeof BOSSES;

export const BOSS_FIGHT = {
  /** Tid för varningen innan bossen kommer in. */
  introTime: 2,
  enterSpeed: 70,
  /** Kort paus innan den första attacken, så att bossen inte bara står still. */
  firstPause: 0.3,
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
