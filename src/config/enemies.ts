export interface ProjectileDef {
  sprite: string;
  speed: number;
  halfW: number;
  halfH: number;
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

export type Behaviour = ChargeBehaviour | ShooterBehaviour;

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
    health: 20,
    halfW: 8,
    halfH: 12,
    gold: 2,
    behaviour: {
      type: 'anfall',
      speed: 75,
      sway: 10,
      attackY: [70, 150],
      windup: 0.65,
      lungeSpeed: 210,
    },
  },
  rovare: {
    name: 'Rövare',
    sprite: 'rovare',
    health: 30,
    halfW: 8,
    halfH: 11,
    gold: 3,
    behaviour: {
      type: 'skytt',
      speed: 60,
      stopY: [50, 105],
      strafeSpeed: 22,
      pause: 0.9,
      windup: 0.65,
      shots: 3,
      projectile: { sprite: 'kniv', speed: 135, halfW: 3, halfH: 4 },
    },
  },
} satisfies Record<string, EnemyDef>;

export type EnemyId = keyof typeof ENEMIES;
