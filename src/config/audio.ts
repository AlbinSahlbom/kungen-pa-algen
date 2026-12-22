import seconds from '../assets/genererat/musik.json';

/** Låtarnas exakta längd räknas ut när de skapas, så att de kan repeteras utan skarv. */
export const MUSIC = {
  titel: { seconds: seconds.titel, volume: 0.4 },
  stall: { seconds: seconds.stall, volume: 0.36 },
  bana1: { seconds: seconds.bana1, volume: 0.38 },
  bana2: { seconds: seconds.bana2, volume: 0.38 },
  bana3: { seconds: seconds.bana3, volume: 0.38 },
  bana4: { seconds: seconds.bana4, volume: 0.38 },
  boss: { seconds: seconds.boss, volume: 0.4 },
} as const;

export type MusicId = keyof typeof MUSIC;

/** Volym och kortaste tid mellan två likadana ljud, i sekunder. */
export const SOUNDS = {
  kast: { volume: 0.14, gap: 0.08 },
  traff: { volume: 0.3, gap: 0.05 },
  besegrad: { volume: 0.4, gap: 0.05 },
  mynt: { volume: 0.3, gap: 0.045 },
  hornstot: { volume: 0.6, gap: 0 },
  kross: { volume: 0.55, gap: 0.05 },
  skada: { volume: 0.7, gap: 0 },
  varning: { volume: 0.4, gap: 0.12 },
  plask: { volume: 0.4, gap: 0.12 },
  isbrott: { volume: 0.35, gap: 0.12 },
  foremal: { volume: 0.55, gap: 0 },
  kop: { volume: 0.6, gap: 0 },
  nekad: { volume: 0.5, gap: 0 },
  dod: { volume: 0.7, gap: 0 },
  seger: { volume: 0.7, gap: 0 },
} as const;

export type SoundId = keyof typeof SOUNDS;

export const AUDIO = {
  /** Var i filen musiken börjar. MP3-filer har lite tystnad först. */
  loopStart: 0.1,
  fadeOut: 350,
} as const;
