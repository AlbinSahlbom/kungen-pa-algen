import type { Farg, Skala } from './farger.ts';
import { SKALA } from './farger.ts';
import { MATERIAL, ritaSpira } from './hjalte.ts';
import type { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';

/** Kungen på älgen från sidan, för stallet och titeln. */
const W = 144;
const H = 116;
const NIVAER = [0, 1, 2, 3, 4, 5] as const;
const duk = (): Duk => new Duk(W, H);

const HOV: readonly Skala[] = [
  ['K', 'K', 'l'],
  ['K', 'l', 'm'],
  ['l', 'm', 'o'],
  ['m', 'o', 'p'],
  ['g', 'G', 'y'],
  ['G', 'y', 'Y'],
];

function ben(niva: number): Duk {
  const d = duk();
  const hov = HOV[niva] ?? HOV[0] ?? [];
  const ett = (x: number, topp: number, bak: boolean): void => {
    const skala: Skala = bak ? ['a', 'a', 'b'] : ['a', 'b', 'c'];
    d.yta(
      [
        [x - 4, topp],
        [x + 5, topp],
        [x + 3, 84],
        [x - 2, 84],
      ],
      skala,
    );
    d.yta(
      [
        [x - 2, 84],
        [x + 2, 84],
        [x + 2, 105],
        [x - 1, 105],
      ],
      bak ? 'b' : 'e',
    );
    d.streck(x + 2, 86, x + 2, 104, bak ? 'a' : 'd');
    d.yta(
      [
        [x - 2, 104],
        [x + 3, 104],
        [x + 5, 110],
        [x - 3, 110],
      ],
      hov,
    );
    if (niva >= 4) d.punkt(x, 105, 'w').punkt(x + 1, 106, 'w');
  };
  ett(44, 72, true);
  ett(84, 72, true);
  ett(35, 70, false);
  ett(76, 72, false);
  return d.kontur();
}

function kropp(niva: number): Duk {
  const d = duk();
  const extra = niva * 0.8;
  d.yta(
    [
      [24, 58],
      [19, 62],
      [21, 68],
      [26, 64],
    ],
    SKALA.ljuspals,
  );
  d.oval(54, 66, 31, 13 + extra * 0.7, SKALA.pals);
  d.oval(36, 66, 14, 13 + extra * 0.5, SKALA.pals);
  d.oval(79, 60, 14, 15 + extra, SKALA.pals);
  d.yta(
    [
      [78, 48],
      [92, 40],
      [104, 52],
      [92, 72],
      [80, 72],
    ],
    SKALA.pals,
  );
  // Huvudet: lång nos som hänger framåt, med skäggflik under hakan.
  d.yta(
    [
      [97, 56],
      [103, 56],
      [101, 70 + niva],
      [98, 67],
    ],
    SKALA.pals,
  );
  d.oval(101, 47, 9, 8, SKALA.pals);
  d.yta(
    [
      [100, 41],
      [112, 45],
      [121, 50],
      [120, 58],
      [108, 57],
      [98, 54],
    ],
    SKALA.pals,
  );
  d.oval(118, 54, 5.5, 5.5, SKALA.ljuspals);
  d.streck(113, 58, 119, 58, 'a').punkt(121, 52, 'K').punkt(121, 53, 'K');
  d.ruta(104, 45, 3, 3, 'w').ruta(105, 45, 2, 3, 'k').streck(103, 43, 107, 43, 'a');
  // Örat
  d.yta(
    [
      [93, 44],
      [84, 39],
      [83, 43],
      [92, 48],
    ],
    ['b', 'c', 'e', 'e'],
  );
  // Tjockare päls: man och bukfransar.
  for (let i = 0; i < niva * 7; i++) {
    const x = 30 + brus(i, 3, niva) * 58;
    const y = 76 + extra + brus(i, 5, niva) * 3;
    d.streck(x, y - 3, x - 1, y + niva * 0.8, i % 3 ? 'c' : 'd');
  }
  for (let i = 0; i < niva * 4; i++) {
    const t = brus(i, 9, niva);
    const x = 80 + t * 14;
    const y = 50 - t * 8;
    d.streck(x, y + 2, x - 3, y - 1 - niva * 0.5, i % 2 ? 'e' : 'd');
    d.streck(88 + t * 8, 68, 87 + t * 8, 70 + niva * 1.4, i % 2 ? 'd' : 'c');
  }
  return d.kontur();
}

function horn(niva: number, bak: boolean): Duk {
  const d = duk();
  const skala: Skala = bak ? ['b', 'c', 'd', 'e'] : SKALA.horn;
  const n = niva;
  const bx = bak ? 104 : 98;
  const cx = (bak ? 116 : 90) + (bak ? n * 0.6 : -n * 1.2);
  const cy = 27 - n * 1.3;
  const rx = 8 + n * 1.5;
  const ry = 5 + n * 0.9;
  d.streck(bx, 41, (bx + cx) / 2, 36 - n * 0.3, skala[1] ?? 'c', 4);
  d.streck((bx + cx) / 2, 36 - n * 0.3, cx, cy, skala[2] ?? 'd', 4);
  d.oval(cx, cy, rx, ry, skala);
  const taggar = 4 + n;
  for (let i = 0; i < taggar; i++) {
    const v = Math.PI * (1.02 + (0.94 * i) / (taggar - 1));
    const langd = 4 + n * 0.8;
    const x = cx + Math.cos(v) * rx * 0.95;
    const y = cy + Math.sin(v) * ry * 0.95;
    d.streck(x, y, x + Math.cos(v) * langd * 0.7, y - langd, skala[3] ?? 'f', 2);
  }
  if (!bak && n >= 4) d.streck(cx - rx * 0.6, cy + 1, cx + rx * 0.6, cy + 1, 'y', n === 5 ? 2 : 1);
  return d.kontur();
}

function seldon(niva: number): Duk {
  const d = duk();
  const rem: Farg = niva > 3 ? 's' : 'R';
  const besl: Farg = niva > 1 ? 'y' : 'o';
  // Grimma
  d.streck(110, 45, 109, 57, rem, 2).streck(97, 50, 110, 50, rem, 1).ruta(109, 49, 3, 3, besl);
  if (niva >= 2) {
    d.streck(88, 45, 95, 70, rem, 3);
    for (let i = 0; i < 4; i++) d.ruta(89 + i * 2, 48 + i * 6, 2, 2, 'y');
  }
  if (niva >= 3) {
    d.streck(24, 62, 48, 58, rem, 2).streck(24, 70, 48, 72, rem, 2);
    for (let i = 0; i < 4; i++) d.ruta(27 + i * 6, 70, 2, 5, 'y');
  }
  if (niva >= 4) {
    d.yta(
      [
        [98, 40],
        [92, 28],
        [97, 22],
        [102, 27],
        [102, 40],
      ],
      SKALA.mantel,
    );
    d.ruta(97, 39, 6, 3, 'y');
  }
  if (niva >= 5) {
    d.streck(86, 74, 70, 78, 'y', 2);
    for (let i = 0; i < 6; i++) d.oval(72 + i * 3, 79 - i * 0.6, 1.2, 1.6, SKALA.guld);
  }
  return d.kontur();
}

function klocka(niva: number): Duk {
  const d = duk();
  const r = 2.4 + niva * 0.8;
  d.streck(84, 47, 97, 69, 'R', 3).streck(84, 47, 97, 69, 's', 1);
  const y = 71 + r;
  d.yta(
    [
      [96, 69],
      [99, 69],
      [98 + r, y + r],
      [97 - r, y + r],
    ],
    SKALA.guld,
  );
  d.streck(96 - r, y + r + 1, 99 + r, y + r + 1, 'Y');
  d.ruta(97, y + r + 2, 2, 2, 'K');
  return d.kontur();
}

function kista(niva: number): Duk {
  const d = duk();
  const w = 14 + niva * 2;
  const h = 9 + niva * 1.6;
  const x = Math.round(39 - w);
  const y = Math.round(59 - h);
  const hojd = Math.round(h);
  const besl: Farg = niva >= 3 ? 'y' : 'o';
  if (niva >= 4) {
    for (let i = 1; i < w - 1; i++) {
      const topp = 1 + Math.round(Math.sin((i / w) * Math.PI) * (niva - 1) + brus(i, 1));
      for (let j = 0; j < topp; j++) d.punkt(x + i, y - 1 - j, brus(i, j, 4) > 0.6 ? 'Y' : 'y');
    }
  }
  d.ruta(x, y, w, hojd, 'c')
    .ruta(x, y, w, 2, 'e')
    .ruta(x, y + hojd - 2, w, 2, 'b');
  d.ruta(x, y, 2, hojd, besl)
    .ruta(x + w - 2, y, 2, hojd, besl)
    .ruta(x, y + 4, w, 1, besl);
  d.ruta(x + Math.floor(w / 2) - 1, y + 3, 3, 4, 'Y').punkt(x + Math.floor(w / 2), y + 5, 'K');
  return d.kontur();
}

const RYGG: readonly (readonly number[])[] = [
  [],
  [-24],
  [-38, -10],
  [-48, -26, -4],
  [-60, -40, -20, 0],
  [-70, -52, -34, -16, 2],
];

function ryggspiror(niva: number): Duk {
  const d = duk();
  for (const vinkel of RYGG[niva] ?? []) ritaSpira(d, 53, 42, vinkel, 32, 2);
  return d.kontur();
}

function kung(niva: number): Duk {
  const d = duk();
  const skala = MATERIAL[niva] ?? SKALA.stal;
  const tyg = SKALA.mantel;
  // Sadel och täcke
  d.yta(
    [
      [44, 52],
      [76, 50],
      [78, 74],
      [46, 76],
    ],
    ['q', 'q', 'Q', 'Q'],
  );
  d.streck(46, 76, 78, 74, 'y', 2).streck(44, 53, 46, 75, 'y');
  // Mantel som faller bakåt
  d.yta(
    [
      [54, 24],
      [62, 26],
      [58, 50],
      [46, 68],
      [34, 66],
      [44, 46],
    ],
    tyg,
  );
  d.streck(52, 32, 42, 64, 'R', 2).streck(56, 34, 48, 62, 'S');
  d.streck(34, 67, 47, 69, 'w', 3).punkt(36, 67, 'k').punkt(41, 68, 'k').punkt(46, 69, 'k');
  // Ben och stövel
  d.yta(
    [
      [56, 48],
      [70, 46],
      [75, 56],
      [71, 66],
      [64, 66],
      [64, 58],
    ],
    niva ? skala : ['q', 'Q', 'Q', 'z'],
  );
  d.yta(
    [
      [64, 65],
      [71, 65],
      [71, 76],
      [78, 78],
      [78, 81],
      [64, 81],
    ],
    niva >= 3 ? skala : ['K', 'a', 'b', 'c'],
  );
  // Mage och bröst
  d.oval(63, 41, 10, 12, niva ? skala : ['R', 's', 's', 'S']);
  d.streck(54, 49, 72, 47, niva >= 4 ? 'Y' : 'K', 3).ruta(66, 46, 4, 4, 'y');
  if (niva === 2) for (let i = 0; i < 6; i++) d.punkt(57 + (i % 3) * 4, 36 + (i > 2 ? 6 : 0), 'y');
  if (niva >= 3) d.streck(56, 36, 58, 48, skala[0] ?? 'l').streck(56, 42, 70, 41, skala[1] ?? 'm');
  // Hermelinkrage
  d.oval(59, 30, 9, 3.5, SKALA.vitt).punkt(54, 31, 'k').punkt(58, 32, 'k').punkt(52, 29, 'k');
  // Huvud, hår och skägg
  d.oval(61, 20, 8, 8.5, SKALA.hud);
  d.yta(
    [
      [53, 15],
      [59, 14],
      [57, 28],
      [50, 30],
      [51, 20],
    ],
    SKALA.vitt,
  );
  d.yta(
    [
      [60, 21],
      [72, 21],
      [77, 32],
      [74, 44],
      [68, 48],
      [62, 40],
      [58, 28],
    ],
    SKALA.vitt,
  );
  d.streck(66, 28, 69, 42, 'p').streck(62, 28, 66, 40, 'o').streck(71, 27, 73, 38, 'p');
  d.yta(
    [
      [64, 20],
      [73, 20],
      [76, 23],
      [67, 24],
    ],
    SKALA.vitt,
  );
  d.oval(70, 18.5, 2.6, 2, ['h', 'H', 'I', 'I']).ruta(66, 15, 2, 3, 'k').punkt(66, 15, 'w');
  d.streck(64, 12, 69, 13, 'w', 2).punkt(68, 24, 'R').punkt(69, 24, 'R');
  // Krona
  d.text(KRONA, 51, 4);
  return d.kontur();
}

const KRONA = [
  '.Y......Y......Y.',
  'yyy....yyy....yyy',
  '.yG....yYG....yG.',
  '.yyG..yyyyG..yyG.',
  '.yyyGyyyyyyGyyyG.',
  '.ysyyyysSyyyysyG.',
  '.yyyyyysRyyyyyyG.',
  '.YYyyyyyyyyyyyGG.',
  '.GzGGsGGzGGsGGzG.',
  '.gGGGGGGGGGGGGGg.',
];

function arm(niva: number): Duk {
  const d = duk();
  const skala = MATERIAL[niva] ?? SKALA.stal;
  d.streck(58, 34, 70, 43, 'R', 7).streck(58, 33, 70, 42, 's', 5).streck(70, 42, 81, 37, 's', 5);
  d.streck(59, 31, 68, 39, 'S', 1);
  if (niva === 0) {
    d.oval(83, 36, 3.4, 3.4, SKALA.hud);
  } else {
    d.streck(74, 40, 80, 37, skala[1] ?? 'm', 6 + Math.floor(niva / 2));
    d.oval(83, 36, 3.6 + niva * 0.35, 3.6 + niva * 0.35, skala);
    d.streck(75, 37, 78, 43, niva >= 4 ? 'Y' : (skala[3] ?? 'p'), 1);
    if (niva >= 4) d.ruta(83, 35, 2, 2, niva === 5 ? 's' : 'z');
  }
  return d.kontur();
}

function spira(niva: number): Duk {
  const d = duk();
  const a = 14;
  const langd = 32 + niva * 1.5;
  ritaStorSpira(d, 80, 50, a, langd, niva);
  return d.kontur();
}

function ritaStorSpira(
  d: Duk,
  x: number,
  y: number,
  vinkel: number,
  langd: number,
  niva: number,
): void {
  const a = (vinkel * Math.PI) / 180;
  const tx = x + Math.sin(a) * langd;
  const ty = y - Math.cos(a) * langd;
  d.streck(x, y, tx, ty, 'G', 2 + Math.floor(niva / 3));
  d.streck(x, y, tx, ty, 'y', 1);
  d.oval(x, y, 1.6, 1.6, SKALA.guld);
  const r = 2.8 + niva * 0.75;
  if (niva >= 3) {
    d.streck(tx - r - 2, ty, tx + r + 2, ty, 'y', 2).streck(tx, ty - r - 3, tx, ty, 'Y', 2);
  }
  d.oval(tx, ty, r, r, SKALA.guld);
  if (niva >= 1)
    d.oval(tx, ty, r * 0.5, r * 0.5, niva === 5 ? ['Q', 'z', 'z', 'w'] : ['R', 's', 'S', 'S']);
  if (niva === 5)
    d.punkt(tx - r - 3, ty, 'w')
      .punkt(tx + r + 3, ty, 'w')
      .punkt(tx, ty - r - 4, 'w');
}

export function portratt(): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  const lagg = (namn: string, bild: Bild): void => void bilder.set(`sida/${namn}`, bild);
  for (const n of NIVAER) {
    lagg(`ben/${n}`, ben(n));
    lagg(`kropp/${n}`, kropp(n));
    lagg(`horn/${n}`, horn(n, false));
    lagg(`horn-bak/${n}`, horn(n, true));
    lagg(`kung/${n}`, kung(n));
    lagg(`arm/${n}`, arm(n));
    lagg(`spira/${n}`, spira(n));
    if (n === 0) continue;
    lagg(`seldon/${n}`, seldon(n));
    lagg(`klocka/${n}`, klocka(n));
    lagg(`kista/${n}`, kista(n));
    lagg(`ryggspiror/${n}`, ryggspiror(n));
  }
  return bilder;
}
