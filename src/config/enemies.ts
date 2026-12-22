export interface ProjectileDef {
  sprite: string;
  speed: number;
  halfW: number;
  halfH: number;
  /** Bilden vrids inte i färdriktningen. */
  upright?: boolean;
}

/** Något som kastas i en båge och landar på en plats som är markerad under hela flykten. */
export interface SplashDef {
  sprite: string;
  flight: number;
  radius: number;
  /** Vad som blir kvar på marken. */
  leaves?: 'gyttja' | 'vak';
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

/** Simmar under ytan, kommer upp som varning och hoppar mot platsen där spelaren var. */
export interface LeapBehaviour {
  type: 'hoppar';
  riseY: readonly [number, number];
  hidden: number;
  windup: number;
  leapSpeed: number;
  leaps: number;
  reach: number;
}

/** Går fram, höjer något tungt som varning och kastar det i en båge mot en markerad plats. */
export interface LobberBehaviour {
  type: 'kastare';
  speed: number;
  stopY: readonly [number, number];
  strafeSpeed: number;
  pause: number;
  windup: number;
  dodge: number;
  throws: number;
  splash: SplashDef;
}

/** Kastar sig på magen och glider snett över isen. Studsar mot kanterna tills den är förbi. */
export interface BounceBehaviour {
  type: 'studsar';
  speed: number;
  stopY: readonly [number, number];
  windup: number;
  dodge: number;
  slideSpeed: number;
  /** Farten i sidled är aldrig lägre än så här, så att den alltid hinner studsa. */
  minSideSpeed: number;
}

/** Störtdyker i en båge genom platsen där spelaren var, och upp på andra sidan. */
export interface SwoopBehaviour {
  type: 'störtdyker';
  speed: number;
  stopY: readonly [number, number];
  windup: number;
  dodge: number;
  /** Tid för en hel dykning, från höjden ner till spelaren och upp igen. */
  seconds: number;
  swoops: number;
}

export type Behaviour =
  | ChargeBehaviour
  | ShooterBehaviour
  | ChaseBehaviour
  | DiverBehaviour
  | LeapBehaviour
  | LobberBehaviour
  | BounceBehaviour
  | SwoopBehaviour;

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
    gold: 15,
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
    gold: 10,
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
  gadda: {
    name: 'Jättegädda',
    sprite: 'gadda',
    health: 130,
    halfW: 7,
    halfH: 13,
    gold: 9,
    behaviour: {
      type: 'hoppar',
      riseY: [52, 112],
      hidden: 0.8,
      windup: 0.75,
      leapSpeed: 235,
      leaps: 3,
      reach: 60,
    },
  },
  flodtroll: {
    name: 'Flodtroll',
    sprite: 'flodtroll',
    health: 270,
    halfW: 12,
    halfH: 13,
    gold: 15,
    behaviour: {
      type: 'kastare',
      speed: 130,
      stopY: [48, 92],
      strafeSpeed: 34,
      pause: 0.8,
      windup: 0.8,
      dodge: 26,
      throws: 3,
      splash: { sprite: 'stenblock', flight: 0.95, radius: 25 },
    },
  },
  istroll: {
    name: 'Istroll',
    sprite: 'istroll',
    health: 200,
    halfW: 10,
    halfH: 11,
    gold: 12,
    behaviour: {
      type: 'studsar',
      speed: 140,
      stopY: [50, 105],
      windup: 0.8,
      dodge: 30,
      slideSpeed: 205,
      minSideSpeed: 85,
    },
  },
  svan: {
    name: 'Arg svan',
    sprite: 'svan',
    health: 155,
    halfW: 8,
    halfH: 8,
    gold: 10,
    behaviour: {
      type: 'störtdyker',
      speed: 150,
      stopY: [44, 78],
      windup: 0.75,
      dodge: 22,
      seconds: 2,
      swoops: 2,
    },
  },
} satisfies Record<string, EnemyDef>;

export type EnemyId = keyof typeof ENEMIES;
