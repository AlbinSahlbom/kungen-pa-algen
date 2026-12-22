import { DISPLAY } from './display';

/** Kungens och älgens värden utan uppgraderingar. Tider är i sekunder, avstånd i pixlar. */
export const START = {
  health: 100,
  enemyDamage: 20,
  obstacleDamage: 15,
  invulnerableAfterHit: 1,
  spiraDamage: 10,
  throwInterval: 0.45,
  speed: 110,
  hornDamage: 40,
  hornCooldown: 5,
  pickupRange: 16,
} as const;

export const PLAYER = {
  startX: DISPLAY.width / 2,
  startY: 320,
  /** Spelaren rör sig i de nedre två tredjedelarna av skärmen, mellan träden i kanterna. */
  area: {
    left: 30,
    right: DISPLAY.width - 30,
    top: Math.ceil(DISPLAY.height / 3) + 20,
    bottom: DISPLAY.height - 30,
  },
  /** Träffområdet är mindre än figuren. */
  hit: { halfW: 8, halfH: 15 },
  /** Så långt efter fingret får älgen ligga. */
  maxDragLag: 36,
} as const;

export const HORN = {
  duration: 0.4,
  rushSpeed: 250,
  /** Extra osårbarhet efter rusningen, så att man hinner ut ur en fiende. */
  graceAfter: 0.25,
  /** Hornen når längre än älgens kropp. */
  hit: { halfW: 20, halfH: 26, offsetY: -10 },
  /** Ett tryck strax innan hornstöten är laddad räknas ändå. */
  buffer: 0.15,
} as const;

/** Så länge syns dödsanimationen innan rundan är slut. */
export const DEATH_TIME = 1.6;

/** Blinkningar per sekund när spelaren är osårbar efter en träff. */
export const BLINK_RATE = 9;

export const SHOT = {
  speed: 330,
  halfW: 4,
  halfH: 8,
  offsetY: -30,
} as const;

/** Skroll i pixlar per sekund för varje bakgrundslager, relativt marken. */
export const SCROLL = {
  layers: { ground: 1, edge: 1.25, canopy: 1.7 },
  pixelsPerMeter: 12,
} as const;

/** Längsta tidssteg för spellogiken. Längre bildrutor delas upp. */
export const MAX_STEP = 1 / 40;
/** Längre uppehåll än så här (till exempel vid laddning) hoppas över. */
export const MAX_FRAME = 0.25;
