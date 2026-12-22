export interface ProjectileDef {
  sprite: string;
  speed: number;
  halfW: number;
  halfH: number;
  /** Bilden vrids inte i färdriktningen. */
  upright?: boolean;
}

/** Springer nedåt, stannar till som varning och kastar sig mot platsen där spelaren var. */
export interface ChargeBehaviour {
  type: 'anfall';
  speed: number;
  /** Hur långt djuret svajar i sidled. */
  sway: number;
  /** Anfaller någonstans mellan de här höjderna på skärmen. */
  attackY: readonly [number, number];
  windup: number;
  lungeSpeed: number;
}

/** Går fram till en plats, skjuter ett antal gånger efter varning och går sedan vidare. */
export interface ShooterBehaviour {
  type: 'skytt';
  speed: number;
  stopY: readonly [number, number];
  strafeSpeed: number;
  pause: number;
  windup: number;
  shots: number;
  projectile: ProjectileDef;
}

/** Svävar in, blossar upp som varning och följer sedan efter spelaren en stund. */
export interface ChaseBehaviour {
  type: 'förföljer';
  speed: number;
  sway: number;
  attackY: readonly [number, number];
  windup: number;
  chaseSpeed: number;
  /** Hur snabbt riktningen kan ändras, i pixlar per sekund i kvadrat. */
  turn: number;
  seconds: number;
}

/** Gömmer sig under ytan, dyker upp, skjuter en solfjäder och dyker igen på en ny plats. */
export interface DiverBehaviour {
  type: 'dyker';
  riseY: readonly [number, number];
  hidden: number;
  windup: number;
  /** Tid ovanför ytan efter skotten. */
  exposed: number;
  dives: number;
  /** Hur långt i sidled nästa plats kan ligga. */
  reach: number;
  count: number;
  spread: number;
  projectile: ProjectileDef;
}

export type Behaviour = ChargeBehaviour | ShooterBehaviour | ChaseBehaviour | DiverBehaviour;

export interface EnemyDef {
  name: string;
  sprite: string;
  health: number;
  halfW: number;
  halfH: number;
  gold: number;
  behaviour: Behaviour;
}

/** En ny fiende med ett befintligt beteende läggs till här och ingen annanstans. */
export const ENEMIES = {
  varg: {
    name: 'Varg',
    sprite: 'varg',
    health: 14,
    halfW: 7,
    halfH: 11,
    gold: 6,
    behaviour: {
      type: 'anfall',
      speed: 75,
      sway: 10,
      attackY: [70, 150],
      windup: 0.75,
      lungeSpeed: 175,
    },
  },
  rovare: {
    name: 'Rövare',
    sprite: 'rovare',
    health: 24,
    halfW: 8,
    halfH: 11,
    gold: 7,
    behaviour: {
      type: 'skytt',
      speed: 60,
      stopY: [50, 105],
      strafeSpeed: 22,
      pause: 1,
      windup: 0.75,
      shots: 3,
      projectile: { sprite: 'kniv', speed: 120, halfW: 3, halfH: 4 },
    },
  },
  nacken: {
    name: 'Näcken',
    sprite: 'nacken',
    health: 165,
    halfW: 9,
    halfH: 11,
    gold: 10,
    behaviour: {
      type: 'dyker',
      riseY: [58, 118],
      hidden: 1,
      windup: 0.8,
      exposed: 1.1,
      dives: 3,
      reach: 55,
      count: 3,
      spread: 40,
      projectile: { sprite: 'not', speed: 105, halfW: 3, halfH: 4, upright: true },
    },
  },
  irrbloss: {
    name: 'Irrbloss',
    sprite: 'irrbloss',
    health: 82,
    halfW: 6,
    halfH: 6,
    gold: 6,
    behaviour: {
      type: 'förföljer',
      speed: 55,
      sway: 26,
      attackY: [70, 130],
      windup: 0.7,
      chaseSpeed: 98,
      turn: 125,
      seconds: 6,
    },
  },
} satisfies Record<string, EnemyDef>;

export type EnemyId = keyof typeof ENEMIES;
