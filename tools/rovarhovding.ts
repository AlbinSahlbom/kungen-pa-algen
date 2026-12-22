import { SKALA } from './farger.ts';
import type { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';

export const BOSSRUTOR = [
  'sta0',
  'sta1',
  'kastar',
  'visslar',
  'laddar',
  'rusar0',
  'rusar1',
] as const;
type Ruta = (typeof BOSSRUTOR)[number];

/** Rövarhövdingen: bred, skäggig och med fjäder i hatten. */
function hovding(ruta: Ruta): Duk {
  const d = new Duk(72, 74).origo(8, 8);
  const rusar = ruta.startsWith('rusar');
  const ned = ruta === 'laddar' ? 5 : rusar ? 3 : ruta === 'sta1' ? 1 : 0;
  const steg = ruta === 'rusar0' ? 5 : ruta === 'rusar1' ? -5 : 0;
  // Ben och stövlar
  d.ruta(16, 44, 9, 10 + Math.max(0, steg), 'q').ruta(31, 44, 9, 10 + Math.max(0, -steg), 'q');
  d.yta(
    [
      [14, 51 + Math.max(0, steg)],
      [26, 51 + Math.max(0, steg)],
      [26, 60 + Math.max(0, steg)],
      [12, 60 + Math.max(0, steg)],
    ],
    SKALA.lader,
  );
  d.yta(
    [
      [30, 51 + Math.max(0, -steg)],
      [42, 51 + Math.max(0, -steg)],
      [44, 60 + Math.max(0, -steg)],
      [30, 60 + Math.max(0, -steg)],
    ],
    SKALA.lader,
  );
  const y = ned;
  // Rock av päls
  d.oval(27.5, 36 + y, 18, 14, ['R', 's', 's', 'S']);
  d.yta(
    [
      [11, 26 + y],
      [20, 24 + y],
      [18, 50 + y],
      [7, 48 + y],
    ],
    SKALA.pals,
  );
  d.yta(
    [
      [44, 26 + y],
      [35, 24 + y],
      [37, 50 + y],
      [48, 48 + y],
    ],
    SKALA.pals,
  );
  for (let i = 0; i < 18; i++) {
    const x = i < 9 ? 7 + i * 1.3 : 37 + (i - 9) * 1.3;
    d.streck(x, 47 + y, x, 50 + y + brus(i, 1) * 3, i % 2 ? 'c' : 'd');
  }
  d.streck(14, 45 + y, 41, 45 + y, 'K', 4)
    .ruta(24, 43 + y, 8, 6, 'y')
    .ruta(26, 45 + y, 4, 2, 'g');
  d.streck(16, 28 + y, 38, 42 + y, 'a', 2);
  // Armar
  const arm = (x1: number, y1: number, x2: number, y2: number): void => {
    d.streck(x1, y1, x2, y2, 'b', 8).streck(x1 - 1, y1 - 1, x2 - 1, y2 - 1, 'd', 5);
    d.oval(x2, y2, 4.6, 4.6, SKALA.hud);
  };
  const klubba = (x1: number, y1: number, x2: number, y2: number): void => {
    d.streck(x1, y1, x2, y2, 'b', 4).streck(x1, y1, x2, y2, 'd', 2);
    d.oval(x2, y2, 6.5, 6.5, SKALA.tra);
    for (const [px, py] of [
      [-6, -2],
      [6, -2],
      [-3, -6],
      [3, -6],
      [0, 5],
    ] as const) {
      d.ruta(Math.round(x2 + px), Math.round(y2 + py), 2, 2, 'w');
    }
  };
  if (ruta === 'kastar') {
    arm(11, 29 + y, 2, 14 + y);
    arm(44, 29 + y, 53, 14 + y);
    for (const x of [-1, 3, 51, 55])
      d.yta(
        [
          [x, 11 + y],
          [x + 1, 1 + y],
          [x + 2, 11 + y],
        ],
        ['o', 'p', 'w', 'w'],
      );
  } else if (ruta === 'visslar') {
    klubba(8, 46 + y, 0, 58 + y);
    arm(11, 29 + y, 6, 43 + y);
    arm(44, 30 + y, 36, 24 + y);
  } else if (ruta === 'laddar' || rusar) {
    klubba(50, 24 + y, 54, 6 + y);
    arm(11, 29 + y, 5, 38 + y);
    arm(44, 29 + y, 50, 24 + y);
  } else {
    klubba(50, 44 + y, 56, 26 + y);
    arm(11, 29 + y, 5, 42 + y);
    arm(44, 29 + y, 50, 42 + y);
  }
  // Huvud
  d.oval(27.5, 17 + y, 11, 11, SKALA.hud);
  d.oval(27.5, 26 + y, 12, 9, ['k', 'K', 'a', 'a']);
  for (let i = 0; i < 9; i++)
    d.streck(17 + i * 2.6, 30 + y, 18 + i * 2.2, 35 + y + (i % 3), i % 2 ? 'K' : 'a', 2);
  const mun = ruta === 'visslar';
  if (mun) d.oval(29, 24 + y, 2, 2, ['r', 'r', 'r', 'r']);
  else
    d.ruta(22, 23 + y, 12, 4, 'r')
      .ruta(23, 23 + y, 10, 1, 'w')
      .punkt(25, 24 + y, 'y');
  d.oval(27.5, 19 + y, 2.8, 2.4, ['h', 'H', 'S', 'I']);
  // Ögonlapp och ilsket öga
  d.oval(33, 15 + y, 3.4, 3, ['k', 'k', 'K', 'K']).streck(16, 11 + y, 38, 15 + y, 'k');
  d.ruta(20, 14 + y, 5, 3, 'w')
    .ruta(22, 14 + y, 2, 3, 'k')
    .streck(18, 11 + y, 25, 13 + y, 'k', 2);
  // Hatt med fjäder
  d.yta(
    [
      [10, 10 + y],
      [45, 10 + y],
      [40, 6 + y],
      [15, 6 + y],
    ],
    SKALA.gront,
  );
  d.yta(
    [
      [16, 7 + y],
      [20, -3 + y],
      [35, -4 + y],
      [39, 7 + y],
    ],
    SKALA.gront,
  );
  d.ruta(16, 5 + y, 24, 2, 'y');
  d.yta(
    [
      [36, 5 + y],
      [44, -7 + y],
      [50, -6 + y],
      [42, 5 + y],
    ],
    SKALA.mantel,
  );
  d.streck(38, 4 + y, 47, -6 + y, 'Y');
  return d.kontur();
}

export function rovarhovding(): Map<string, Bild> {
  return new Map(BOSSRUTOR.map((ruta) => [`rovarhovding/${ruta}`, hovding(ruta)]));
}
