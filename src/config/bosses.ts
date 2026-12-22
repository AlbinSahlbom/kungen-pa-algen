import type { ProjectileDef, SplashDef } from './enemies';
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

/** Kastar saker i en båge mot markerade platser. */
export interface SplashAttack {
  type: 'grytkast';
  pose: string;
  windup: number;
  rounds: readonly [calm: number, angry: number];
  /** Platser per omgång. En av dem är där spelaren står. */
  spots: readonly [calm: number, angry: number];
  interval: number;
  splash: SplashDef;
}

/** Sveper tvärs över skärmen på markerade höjder. Spelaren måste flytta sig uppåt eller nedåt. */
export interface SweepAttack {
  type: 'svep';
  pose: string;
  windup: number;
  sweeps: readonly [calm: number, angry: number];
  /** Antal samtidiga höjder. En av dem är där spelaren står. */
  bands: readonly [calm: number, angry: number];
  halfH: number;
  /** Hur länge svepet är farligt. */
  strike: number;
  sprite: string;
}

/**
 * En stråle rakt nedåt som börjar där spelaren står och sedan glider åt den sida där det finns
 * mest plats. Den stannar innan kanten, så att det alltid finns en säker remsa kvar.
 */
export interface BeamAttack {
  type: 'stråle';
  pose: string;
  windup: number;
  beams: readonly [calm: number, angry: number];
  halfW: number;
  /** Farten i sidled. Alltid lägre än älgens. */
  speed: readonly [calm: number, angry: number];
  /**
   * Bredden på den säkra remsan vid den bortre kanten. Den är bredare när spelaren står så långt
   * ut åt sidan att det inte finns plats att ställa sig bakom strålen.
   */
  safe: { wide: number; narrow: number };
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

export type BossAttack =
  FanAttack | RushAttack | RollAttack | SplashAttack | SpiralAttack | SweepAttack | BeamAttack;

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
    health: 11000,
    halfW: 17,
    halfH: 18,
    gold: 110,
    homeY: 84,
    sway: { width: 66, speed: 0.8 },
    pause: 0.65,
    pauseWhenAngry: 0.25,
    attacks: [
      {
        type: 'grytkast',
        pose: 'kastar',
        windup: 0.7,
        rounds: [3, 4],
        spots: [4, 6],
        interval: 0.72,
        splash: { sprite: 'gryta', flight: 0.85, radius: 24, leaves: 'gyttja' },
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
  sjoormen: {
    name: 'Sjöormen',
    sprite: 'sjoorm',
    idle: ['sta0', 'sta1'],
    walk: ['rusar0', 'rusar1'],
    health: 14500,
    halfW: 16,
    halfH: 20,
    gold: 110,
    homeY: 84,
    sway: { width: 70, speed: 1 },
    pause: 0.75,
    pauseWhenAngry: 0.35,
    attacks: [
      {
        type: 'svep',
        pose: 'dyker',
        windup: 1.05,
        sweeps: [2, 3],
        bands: [1, 2],
        halfH: 24,
        strike: 0.4,
        sprite: 'svans',
      },
      {
        type: 'solfjäder',
        pose: 'spottar',
        windup: 0.8,
        count: [6, 7],
        spread: 88,
        volleys: [3, 5],
        volleyGap: 0.55,
        projectile: { sprite: 'vattenklot', speed: 150, halfW: 4, halfH: 4 },
      },
      { type: 'rusning', pose: 'laddar', windup: 0.85, speed: 380, rushes: [2, 4] },
    ],
  },
  isdraken: {
    name: 'Isdraken',
    sprite: 'isdrake',
    idle: ['sta0', 'sta1'],
    walk: ['sta0', 'sta1'],
    health: 15500,
    halfW: 18,
    halfH: 19,
    gold: 115,
    homeY: 82,
    sway: { width: 64, speed: 0.9 },
    pause: 0.75,
    pauseWhenAngry: 0.35,
    attacks: [
      {
        type: 'stråle',
        pose: 'blaser',
        windup: 1.05,
        beams: [2, 3],
        halfW: 12,
        speed: [66, 84],
        safe: { wide: 60, narrow: 30 },
        sprite: 'froststrale',
      },
      {
        type: 'grytkast',
        pose: 'ryter',
        windup: 0.8,
        rounds: [3, 4],
        spots: [3, 4],
        interval: 0.8,
        splash: { sprite: 'istapp', flight: 0.95, radius: 22, leaves: 'vak' },
      },
      {
        type: 'solfjäder',
        pose: 'spottar',
        windup: 0.85,
        count: [6, 7],
        spread: 92,
        volleys: [2, 3],
        volleyGap: 0.65,
        projectile: { sprite: 'isskarva', speed: 142, halfW: 3, halfH: 4 },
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
