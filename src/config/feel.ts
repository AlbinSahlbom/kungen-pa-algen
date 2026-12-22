/** Effekter som gör spelet roligare att titta på men inte ändrar svårigheten. */
export const FEEL = {
  maxParticles: 120,
  life: {
    damm: 0.45,
    rok: 0.5,
    gnista: 0.35,
    flisa: 0.6,
    stank: 0.5,
    droppe: 0.45,
    sno: 0.55,
    isflisa: 0.6,
  },
  dust: { every: 0.11, rushEvery: 0.03 },
  /** Hur länge en träffad fiende lyser vit, i sekunder. */
  hitFlash: 0.07,
  /** Styrkan är en andel av skärmens bredd. */
  shake: {
    light: { milliseconds: 70, strength: 0.004 },
    hard: { milliseconds: 180, strength: 0.012 },
    boss: { milliseconds: 700, strength: 0.012 },
  },
  bannerSeconds: 2,
} as const;
