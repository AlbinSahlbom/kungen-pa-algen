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
  /** Farten in på skärmen. Fienden kan inte träffas av spiror förrän den är framme. */
  speed: number;
  /** Hur långt djuret svajar i sidled. */
  sway: number;
  /** Anfaller någonstans mellan de här höjderna på skärmen. */
  attackY: readonly [number, number];
  windup: number;
  /** Fart i sidled undan spelarens spiror medan fienden varnar. */
  dodge: number;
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
  dodge: number;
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
  dodge: number;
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
    gold: 18,
    behaviour: {
      type: 'anfall',
      speed: 190,
      sway: 5,
      attackY: [45, 105],
      windup: 0.85,
      dodge: 48,
      lungeSpeed: 160,
    },
  },
  rovare: {
    name: 'Rövare',
    sprite: 'rovare',
    health: 24,
    halfW: 8,
    halfH: 11,
    gold: 21,
    behaviour: {
      type: 'skytt',
      speed: 170,
      stopY: [42, 95],
      strafeSpeed: 46,
      pause: 1.1,
      windup: 0.85,
      dodge: 40,
      shots: 2,
      projectile: { sprite: 'kniv', speed: 110, halfW: 3, halfH: 4 },
    },
  },
  nacken: {
    name: 'Näcken',
    sprite: 'nacken',
    health: 175,
    halfW: 9,
    halfH: 11,
    gold: 20,
    behaviour: {
      type: 'dyker',
      riseY: [58, 118],
      hidden: 1,
      windup: 0.8,
      exposed: 1.1,
      dives: 3,
      reach: 55,
      count: 4,
      spread: 54,
      projectile: { sprite: 'not', speed: 105, halfW: 3, halfH: 4, upright: true },
    },
  },
  irrbloss: {
    name: 'Irrbloss',
    sprite: 'irrbloss',
    health: 78,
    halfW: 6,
    halfH: 6,
    gold: 13,
    behaviour: {
      type: 'förföljer',
      speed: 150,
      sway: 10,
      attackY: [45, 110],
      windup: 0.7,
      dodge: 55,
      chaseSpeed: 98,
      turn: 125,
      seconds: 6,
    },
  },
} satisfies Record<string, EnemyDef>;

export type EnemyId = keyof typeof ENEMIES;
