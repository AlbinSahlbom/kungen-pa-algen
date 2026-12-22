import { RATE, spela, type Ton } from './synt.ts';

type Effekt = readonly [seconds: number, ...toner: Ton[]];

const EFFEKTER: Record<string, Effekt> = {
  kast: [
    0.09,
    {
      start: 0,
      langd: 0.08,
      fran: 900,
      till: 420,
      vag: 'puls',
      bredd: 0.25,
      styrka: 0.3,
      avklang: 0.03,
    },
  ],
  traff: [
    0.12,
    { start: 0, langd: 0.1, fran: 5200, till: 1800, vag: 'brus', styrka: 0.35, avklang: 0.03 },
    { start: 0, langd: 0.08, fran: 320, till: 160, vag: 'puls', styrka: 0.25, avklang: 0.03 },
  ],
  besegrad: [
    0.28,
    { start: 0, langd: 0.25, fran: 6000, till: 900, vag: 'brus', styrka: 0.35, avklang: 0.09 },
    {
      start: 0,
      langd: 0.2,
      fran: 520,
      till: 90,
      vag: 'puls',
      bredd: 0.25,
      styrka: 0.3,
      avklang: 0.09,
    },
  ],
  mynt: [
    0.24,
    { start: 0, langd: 0.06, fran: 988, vag: 'puls', styrka: 0.26 },
    { start: 0.06, langd: 0.17, fran: 1319, vag: 'puls', styrka: 0.26, avklang: 0.07 },
  ],
  hornstot: [
    0.5,
    {
      start: 0,
      langd: 0.45,
      fran: 110,
      till: 247,
      vag: 'puls',
      bredd: 0.25,
      styrka: 0.32,
      vibrato: 0.01,
    },
    { start: 0, langd: 0.45, fran: 1200, till: 6500, vag: 'brus', styrka: 0.22, avklang: 0.25 },
  ],
  kross: [
    0.34,
    { start: 0, langd: 0.3, fran: 2600, till: 500, vag: 'brus', styrka: 0.42, avklang: 0.09 },
    { start: 0, langd: 0.16, fran: 130, till: 50, vag: 'triangel', styrka: 0.5, avklang: 0.08 },
  ],
  skada: [
    0.32,
    {
      start: 0,
      langd: 0.3,
      fran: 330,
      till: 80,
      vag: 'puls',
      bredd: 0.5,
      styrka: 0.38,
      avklang: 0.14,
    },
    { start: 0, langd: 0.14, fran: 3000, till: 800, vag: 'brus', styrka: 0.35, avklang: 0.05 },
  ],
  varning: [
    0.2,
    { start: 0, langd: 0.07, fran: 740, vag: 'puls', bredd: 0.25, styrka: 0.2 },
    { start: 0.09, langd: 0.08, fran: 740, vag: 'puls', bredd: 0.25, styrka: 0.2 },
  ],
  plask: [
    0.32,
    { start: 0, langd: 0.3, fran: 1500, till: 260, vag: 'brus', styrka: 0.42, avklang: 0.1 },
    { start: 0.02, langd: 0.2, fran: 210, till: 95, vag: 'triangel', styrka: 0.4, avklang: 0.09 },
  ],
  isbrott: [
    0.34,
    { start: 0, langd: 0.05, fran: 7000, till: 3000, vag: 'brus', styrka: 0.45, avklang: 0.015 },
    { start: 0.07, langd: 0.05, fran: 6000, till: 2500, vag: 'brus', styrka: 0.35, avklang: 0.015 },
    { start: 0.12, langd: 0.2, fran: 1900, till: 420, vag: 'brus', styrka: 0.35, avklang: 0.07 },
    { start: 0.0, langd: 0.12, fran: 1250, till: 480, vag: 'triangel', styrka: 0.3, avklang: 0.04 },
  ],
  foremal: [
    0.42,
    ...[523, 659, 784, 1047].map((fran, i): Ton => ({
      start: i * 0.07,
      langd: 0.12,
      fran,
      vag: 'puls',
      bredd: 0.25,
      styrka: 0.26,
      avklang: 0.09,
    })),
  ],
  kop: [
    0.5,
    ...[392, 494, 587, 784].map((fran, i): Ton => ({
      start: i * 0.06,
      langd: 0.2,
      fran,
      vag: 'puls',
      styrka: 0.22,
      avklang: 0.12,
    })),
    { start: 0.24, langd: 0.2, fran: 1568, vag: 'puls', bredd: 0.125, styrka: 0.2, avklang: 0.1 },
  ],
  nekad: [
    0.22,
    { start: 0, langd: 0.2, fran: 165, till: 131, vag: 'puls', styrka: 0.28, avklang: 0.12 },
  ],
  dod: [
    1.3,
    ...[440, 415, 370, 330, 294, 220].map((fran, i): Ton => ({
      start: i * 0.15,
      langd: i === 5 ? 0.5 : 0.17,
      fran,
      till: fran * 0.94,
      vag: 'puls',
      bredd: 0.25,
      styrka: 0.32,
      avklang: i === 5 ? 0.3 : 0.14,
    })),
    { start: 0.75, langd: 0.5, fran: 110, till: 55, vag: 'triangel', styrka: 0.5, avklang: 0.3 },
  ],
  seger: [
    1.7,
    ...[
      [392, 0, 0.14],
      [392, 0.15, 0.09],
      [392, 0.25, 0.09],
      [523, 0.35, 0.28],
      [494, 0.65, 0.14],
      [587, 0.8, 0.14],
      [784, 0.95, 0.7],
    ].flatMap(([fran = 0, start = 0, langd = 0]): Ton[] => [
      { start, langd, fran, vag: 'puls', bredd: 0.25, styrka: 0.24, vibrato: 0.004 },
      { start, langd, fran: fran * 0.75, vag: 'puls', bredd: 0.5, styrka: 0.14 },
      { start, langd, fran: fran / 4, vag: 'triangel', styrka: 0.3 },
    ]),
  ],
};

export function ljudeffekter(): Map<string, Float32Array> {
  return new Map(
    Object.entries(EFFEKTER).map(([namn, [seconds, ...toner]]) => {
      const ut = new Float32Array(Math.ceil(seconds * RATE));
      for (const ton of toner) spela(ut, ton);
      return [namn, ut];
    }),
  );
}
