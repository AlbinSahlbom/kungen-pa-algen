import type { Farg, Skala } from './farger.ts';
import { PALETT, SKALA } from './farger.ts';
import { mjuktBrus, skuggor } from './granskogen.ts';
import { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';

const TAU = Math.PI * 2;
const ULL = ['.w.', 'www', '.wD', '.C.', '.C.'];
const STARR = ['D..D.', 'C.D.C', '.CCC.', '..B..'];
const NACKROS = ['.vVV.', 'vVwVv', 'vVVv.', '.vv..'];
const HJORTRON = ['.y.', 'yYG', '.v.'];

function mark(): Duk {
  const w = 240;
  const h = 320;
  const d = new Duk(w, h);
  const mitt = (y: number): number => 120 + Math.sin((y / h) * TAU + 2) * 20;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const kant = mjuktBrus(x, y, 20, h, 63) * 34 + mjuktBrus(x, y, 8, h, 64) * 12;
      const land = Math.abs(x - mitt(y)) + kant;
      const ton = mjuktBrus(x, y, 16, h, 61) * 0.7 + mjuktBrus(x, y, 5, h, 62) * 0.3;
      const prick = brus(x, y, 65);
      if (land < 86) {
        const farg: Farg = ton > 0.6 ? 'C' : ton < 0.34 ? 'A' : 'B';
        const blandad = (farg === 'C' && prick < 0.45) || (farg === 'A' && prick < 0.4);
        d.punkt(x, y, blandad ? 'B' : prick > 0.985 ? 'D' : farg);
      } else if (land < 90) {
        d.punkt(x, y, prick > 0.4 ? 'A' : 'K');
      } else {
        const vag = brus(Math.floor(x / 5), Math.floor(y / 2), 66);
        d.punkt(x, y, vag > 0.965 ? 'Q' : ton > 0.58 ? 'q' : 't');
      }
    }
  }
  const lagg = (rader: readonly string[], x: number, y: number): void => {
    for (const dy of [0, -h]) d.text(rader, Math.round(x), Math.round(y + dy));
  };
  for (let i = 0; i < 95; i++) {
    const x = 4 + brus(i, 1, 67) * 228;
    const y = brus(i, 2, 67) * h;
    const val = brus(i, 3, 67);
    if (Math.abs(x - mitt(y)) < 56) {
      if (val < 0.3) lagg(STARR, x, y);
      else if (val < 0.46) lagg(ULL, x, y);
      else if (val < 0.54) lagg(HJORTRON, x, y);
    } else if (Math.abs(x - mitt(y)) > 84 && val < 0.4) lagg(NACKROS, x, y);
  }
  return d;
}

/** En björk eller en död tall som lutar in över myren. */
function trad(seed: number, dod: boolean): Duk {
  const d = new Duk(60, 92).origo(4, 4);
  const lutning = (brus(seed, 1, 70) - 0.5) * 16;
  const topp = 26 + lutning;
  const stam: Skala = dod ? ['l', 'm', 'm', 'o'] : ['o', 'p', 'w', 'w'];
  d.yta(
    [
      [23, 82],
      [30, 82],
      [topp + 2, 8],
      [topp - 1, 8],
    ],
    stam,
  );
  for (let i = 0; i < 9; i++) {
    const y = 14 + i * 7;
    const x = topp + ((y - 8) / 74) * (26.5 - topp);
    d.streck(x - 1, y, x + 1 + (i % 2), y, dod ? 'l' : 'k');
  }
  for (let i = 0; i < 7; i++) {
    const y = 12 + i * 8;
    const x = topp + ((y - 8) / 74) * (26.5 - topp);
    const sida = i % 2 ? 1 : -1;
    const langd = 10 + brus(seed, i, 71) * 9;
    d.streck(x, y, x + sida * langd, y - 7 - brus(seed, i, 72) * 5, dod ? 'm' : 'o');
    if (dod) {
      // Hängande lav
      for (let k = 3; k < langd; k += 3) {
        d.streck(x + sida * k, y - k * 0.6, x + sida * k, y - k * 0.6 + 3 + (k % 2) * 2, 'C');
      }
    } else {
      const lov: Skala = ['u', 'v', 'C', 'D'];
      d.oval(x + sida * langd, y - 8, 8, 6, lov);
    }
  }
  if (!dod) d.oval(topp, 8, 9, 7, ['u', 'v', 'C', 'D']);
  d.oval(26, 84, 9, 3, SKALA.myr);
  return d.kontur('n');
}

function vass(seed: number): Duk {
  const d = new Duk(30, 40).origo(2, 2);
  for (let i = 0; i < 9; i++) {
    const x = 3 + i * 2.6;
    const h = 18 + brus(seed, i, 73) * 15;
    d.streck(x, 35, x + (brus(seed, i, 74) - 0.5) * 7, 35 - h, i % 3 ? 'C' : 'v');
    if (i % 3 === 0)
      d.ruta(Math.round(x + (brus(seed, i, 74) - 0.5) * 7) - 1, Math.round(33 - h), 2, 6, 'c');
  }
  return d.kontur('n');
}

function kant(): Duk {
  const w = 240;
  const h = 400;
  const d = new Duk(w, h);
  const saker: { x: number; y: number; bild: Duk }[] = [];
  for (let i = 0; i < 22; i++) {
    const vanster = i % 2 === 0;
    const y = (i / 22) * h + brus(i, 3, 75) * 12;
    const ut = brus(i, 2, 75) * 14;
    if (i % 4 < 2) saker.push({ x: vanster ? -28 - ut : w - 34 + ut, y, bild: trad(i, i % 8 < 4) });
    else saker.push({ x: vanster ? -6 - ut * 0.6 : w - 22 + ut * 0.6, y: y + 40, bild: vass(i) });
  }
  saker.sort((a, b) => a.y + a.bild.h - b.y - b.bild.h);
  for (const dy of [-h, 0, h]) {
    for (const { x, y, bild } of saker) d.klistra(bild, Math.round(x), Math.round(y + dy));
  }
  return d;
}

/** Dimman har ett hål i mitten och är större än skärmen, så att den kan följa älgen. */
function dimma(fri: number, tat: number): Bild {
  const w = 480;
  const h = 800;
  const d = new Bild(w, h);
  const farg = parseInt(PALETT.o.slice(1), 16);
  const steg = 6;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const avstand = Math.hypot(x - w / 2, y - h / 2) + (brus(x >> 1, y >> 1, 76) - 0.5) * 9;
      const del = Math.min(1, Math.max(0, (avstand - fri) / (tat - fri)));
      const styrka = Math.ceil(del * steg) / steg;
      if (styrka <= 0) continue;
      const i = (y * w + x) * 4;
      d.data[i] = ((farg >> 16) & 255) - 16;
      d.data[i + 1] = ((farg >> 8) & 255) - 4;
      d.data[i + 2] = (farg & 255) - 14;
      d.data[i + 3] = Math.round(styrka * 255);
    }
  }
  return d;
}

function gyttja(halvW: number, halvH: number): Duk {
  const d = new Duk(halvW * 2 + 6, halvH * 2 + 6).origo(3, 3);
  for (let y = 0; y <= halvH * 2; y++) {
    for (let x = 0; x <= halvW * 2; x++) {
      const nx = (x - halvW) / halvW;
      const ny = (y - halvH) / halvH;
      const r = nx * nx + ny * ny + (brus(x >> 2, y >> 1, halvW) - 0.5) * 0.14;
      if (r > 1) continue;
      const virvel = Math.sin(r * 14 + nx * 5) > 0.72;
      d.punkt(x, y, r > 0.84 ? 'a' : virvel ? 'c' : ny < -0.35 ? 'K' : 'a');
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = halvW * (0.5 + brus(i, 1, halvW));
    const y = halvH * (0.6 + brus(i, 2, halvW) * 0.9);
    d.oval(x, y, 2.2, 1.8, ['b', 'c', 'd', 'f']);
  }
  return d.kontur('n');
}

function bjork(ruta: number): Duk {
  const d = new Duk(62, 20).origo(2, 3);
  for (let y = 0; y < 12; y++) {
    for (let x = 3; x < 55; x++) {
      const ljus = 1 - Math.abs(y - 3) / 10;
      const skala: Skala = ['m', 'o', 'p', 'w'];
      const farg = skala[Math.min(3, Math.max(0, Math.floor(ljus * 4)))] ?? 'p';
      const never = brus(Math.floor(x / 4), y + ruta * 5, 77) > 0.8;
      d.punkt(x, y, never ? 'k' : farg);
    }
  }
  for (const x of [3, 54])
    d.oval(x, 5.5, 3, 6, ['d', 'e', 'f', 'F']).oval(x, 5.5, 1.4, 3, ['c', 'd', 'd', 'e']);
  d.streck(18, -1, 21, -3, 'o', 2).streck(38, 12, 41, 14, 'o', 2);
  for (let x = 24; x < 36; x++) if (brus(x, ruta, 78) > 0.4) d.punkt(x, 0, 'D').punkt(x, 1, 'C');
  return d.kontur();
}

function rotvalta(): Duk {
  const d = new Duk(32, 30).origo(3, 3);
  for (let i = 0; i < 9; i++) {
    const v = Math.PI * (0.95 + i * 0.136);
    d.streck(13, 14, 13 + Math.cos(v) * 13, 14 + Math.sin(v) * 13, i % 2 ? 'c' : 'b', 2);
  }
  d.oval(13, 15, 10, 8, SKALA.lader).oval(13, 16, 5, 4, ['K', 'a', 'a', 'b']);
  d.ruta(5, 19, 6, 2, 'C').ruta(15, 20, 6, 2, 'D').ruta(8, 10, 4, 1, 'C');
  return d.kontur();
}

export const NACKENRUTOR = [
  'ga0',
  'ga1',
  'ga2',
  'ga3',
  'varnar',
  'anfall',
  'gomd0',
  'gomd1',
] as const;

const VATTENHUD: Skala = ['v', 'x', 'X', 'F'];

/** Näcken: blek, långhårig och med fiol. Bara överkroppen syns ovanför vattnet. */
function nacken(ruta: (typeof NACKENRUTOR)[number]): Duk {
  const d = new Duk(36, 40).origo(6, 5);
  const ring = (rx: number, farg: Farg): void => {
    for (let i = 0; i < 40; i++) {
      const v = (i / 40) * TAU;
      d.punkt(11.5 + Math.cos(v) * rx, 27 + Math.sin(v) * rx * 0.36, farg);
    }
  };
  if (ruta === 'gomd0' || ruta === 'gomd1') {
    const ett = ruta === 'gomd0';
    ring(ett ? 9 : 12, 'z');
    ring(ett ? 5 : 7, 'Q');
    d.oval(8, ett ? 24 : 22, 1.6, 1.6, SKALA.bloss).oval(15, ett ? 22 : 25, 2, 2, SKALA.bloss);
    d.oval(12, ett ? 20 : 18, 1.1, 1.1, SKALA.bloss);
    return d;
  }
  const guppa = ruta === 'ga1' ? 1 : ruta === 'ga3' ? -1 : 0;
  const y = ruta === 'varnar' ? -2 : guppa;
  // Långt vått hår bakom kroppen
  d.yta(
    [
      [4, 6 + y],
      [19, 6 + y],
      [21, 26],
      [2, 26],
    ],
    ['t', 'u', 'v', 'v'],
  );
  d.oval(11.5, 21 + y, 7, 8, VATTENHUD);
  d.streck(9, 19 + y, 14, 19 + y, 'v').streck(9, 22 + y, 14, 22 + y, 'v');
  // Fiolen under hakan
  d.oval(6, 18 + y, 4, 3, SKALA.lader)
    .oval(3, 20 + y, 3, 2.6, SKALA.lader)
    .streck(8, 17 + y, 0, 21 + y, 'y');
  const strake: Record<string, readonly [number, number, number, number]> = {
    ga0: [1, 12, 16, 21],
    ga1: [0, 14, 15, 23],
    ga2: [2, 11, 17, 20],
    ga3: [0, 14, 15, 23],
    varnar: [12, -3, 23, 8],
    anfall: [-3, 16, 11, 25],
  };
  const [x1, y1, x2, y2] = strake[ruta] ?? [0, 0, 0, 0];
  d.streck(18, 17 + y, x2 + 2, y2 + y, 'x', 3)
    .streck(x1, y1 + y, x2, y2 + y, 'F')
    .ruta(x2, y2 + y - 1, 3, 3, 'X');
  d.oval(11.5, 9 + y, 5.4, 6, VATTENHUD);
  d.yta(
    [
      [5, 9 + y],
      [7, 2 + y],
      [16, 2 + y],
      [18, 9 + y],
      [15, 6 + y],
      [12, 4 + y],
      [8, 6 + y],
    ],
    ['u', 'u', 'v', 'V'],
  );
  const oga: Farg = ruta === 'varnar' || ruta === 'anfall' ? 'S' : 'w';
  d.ruta(8, 8 + y, 2, 2, oga)
    .ruta(13, 8 + y, 2, 2, oga)
    .punkt(9, 9 + y, 'k')
    .punkt(13, 9 + y, 'k');
  d.streck(10, 13 + y, 13, 13 + y, 't');
  // En näckros i håret
  d.ruta(15, 2 + y, 3, 2, 'w').punkt(16, 2 + y, 'y');
  const klar = d.kontur();
  ring(11, 'z');
  ring(8, 'Q');
  return klar;
}

function irrbloss(ruta: string): Duk {
  const d = new Duk(24, 28).origo(5, 5);
  const nr = Number(ruta.at(-1)) || 0;
  const arg = ruta === 'varnar' || ruta === 'anfall';
  const r = ruta === 'varnar' ? 6.6 : 5;
  const skala: Skala = arg ? ['J', 'S', 'y', 'w'] : SKALA.bloss;
  const svaj = [0, 1.5, 0, -1.5][nr] ?? 0;
  d.yta(
    [
      [7 - r + 1, 10],
      [7 + svaj, 10 - r * 2],
      [7 + r - 1, 10],
    ],
    skala,
  );
  d.oval(7, 11, r, r, skala).oval(7, 12, r * 0.55, r * 0.55, ['w', 'w', 'w', 'w']);
  d.punkt(5, 11, 'k').punkt(5, 12, 'k').punkt(9, 11, 'k').punkt(9, 12, 'k');
  if (arg) d.ruta(6, 14, 3, 1, 'k').punkt(4, 10, 'k').punkt(10, 10, 'k');
  d.kontur(arg ? 'r' : 'q');
  // Glöd runt om, som ett glest rutmönster
  for (let y = -4; y < 22; y++) {
    for (let x = -4; x < 18; x++) {
      const avstand = Math.hypot(x - 7, y - 10);
      if (avstand > r + 4.5 || (x + y + nr) % 3 !== 0 || d.filled(x + 5, y + 5)) continue;
      d.punkt(x, y, arg ? 'S' : 'z');
    }
  }
  return d;
}

const NOT = [
  '..kk..',
  '..kykk',
  '..kyyk',
  '..kykk',
  '..ky..',
  'kkky..',
  'kyyy..',
  'kyyk..',
  '.kk...',
];
const GRODA = [
  'x.....x',
  'xV.x.Vx',
  '.VXXXV.',
  '.XVXVX.',
  '.VXXXV.',
  'xVVXVVx',
  'x.VVV.x',
  '..x.x..',
];

export const MYRKARINGRUTOR = ['sta0', 'sta1', 'kastar', 'ropar', 'trollar'] as const;

/** Myrkäringen: krokig, med mossa i håret och en gryta framför sig. */
function myrkaring(ruta: (typeof MYRKARINGRUTOR)[number]): Duk {
  const d = new Duk(76, 78).origo(10, 10);
  const y = ruta === 'sta1' ? 1 : 0;
  // Kjol som går ner i vattnet
  d.yta(
    [
      [14, 34 + y],
      [42, 34 + y],
      [50, 60],
      [6, 60],
    ],
    ['A', 'B', 'j', 'J'],
  );
  for (let i = 0; i < 9; i++)
    d.streck(9 + i * 5, 58, 8 + i * 5, 61 + (i % 3), i % 2 ? 'C' : 'B', 2);
  // Puckel och sjal
  d.oval(28, 32 + y, 17, 13, SKALA.lila);
  d.yta(
    [
      [12, 30 + y],
      [44, 30 + y],
      [38, 45 + y],
      [28, 49 + y],
      [18, 45 + y],
    ],
    ['r', 'j', 'j', 'J'],
  );
  for (let i = 0; i < 8; i++)
    d.streck(
      15 + i * 3.6,
      42 + y - Math.abs(i - 3.5),
      15 + i * 3.6,
      46 + y - Math.abs(i - 3.5),
      'J',
    );
  // Hår av mossa
  d.yta(
    [
      [11, 12 + y],
      [28, 0 + y],
      [45, 12 + y],
      [49, 38 + y],
      [40, 33 + y],
      [16, 33 + y],
      [7, 38 + y],
    ],
    SKALA.myr,
  );
  for (let i = 0; i < 12; i++) {
    const x = 8 + i * 3.6;
    d.streck(x, 16 + y, x + (i < 6 ? -2 : 2), 35 + y + (i % 3) * 2, i % 2 ? 'D' : 'B');
  }
  // Ansikte med lång näsa
  d.oval(28, 18 + y, 11, 11, SKALA.blekhud);
  d.yta(
    [
      [17, 11 + y],
      [28, 5 + y],
      [39, 11 + y],
      [34, 11 + y],
      [28, 9 + y],
      [22, 11 + y],
    ],
    ['B', 'B', 'C', 'D'],
  );
  d.ruta(20, 14 + y, 6, 4, 'Y')
    .ruta(31, 14 + y, 6, 4, 'Y')
    .ruta(23, 15 + y, 2, 3, 'k')
    .ruta(32, 15 + y, 2, 3, 'k');
  d.streck(18, 12 + y, 26, 14 + y, 'A', 2).streck(38, 12 + y, 30, 14 + y, 'A', 2);
  d.yta(
    [
      [26, 15 + y],
      [30, 15 + y],
      [33, 25 + y],
      [27, 23 + y],
    ],
    SKALA.blekhud,
  );
  d.streck(30, 16 + y, 33, 24 + y, 'v')
    .punkt(31, 21 + y, 'r')
    .punkt(32, 21 + y, 'r');
  if (ruta === 'ropar' || ruta === 'trollar') {
    d.oval(27, 27 + y, 4.5, 3.4, ['r', 'r', 'r', 'R'])
      .ruta(25, 24 + y, 2, 2, 'w')
      .ruta(29, 28 + y, 2, 2, 'w');
  } else {
    d.streck(21, 26 + y, 33, 27 + y, 'r', 2).ruta(24, 27 + y, 2, 2, 'w');
  }
  const arm = (x1: number, y1: number, x2: number, y2: number): void => {
    d.streck(x1, y1, x2, y2, 'j', 6).streck(x1, y1 - 1, x2, y2 - 1, 'J', 3);
    d.oval(x2, y2, 3.6, 3.6, SKALA.blekhud);
  };
  const gryta = (x: number, topp: number): void => {
    d.oval(x, topp + 6, 9, 7, ['k', 'K', 'l', 'm']).ruta(x - 9, topp, 19, 3, 'l');
    d.oval(x, topp, 7.5, 2.4, ['v', 'V', 'x', 'X'])
      .punkt(x - 3, topp - 2, 'x')
      .punkt(x + 2, topp - 4, 'X');
  };
  if (ruta === 'kastar') {
    arm(13, 34 + y, 14, 0 + y);
    arm(43, 34 + y, 42, 0 + y);
    gryta(28, -7 + y);
  } else if (ruta === 'trollar') {
    gryta(28, 47);
    arm(13, 34 + y, -1, 12 + y);
    arm(43, 34 + y, 57, 12 + y);
    for (const x of [-1, 57]) {
      d.oval(x, 6 + y, 5, 5, SKALA.bloss).oval(x, 6 + y, 2, 2, ['w', 'w', 'w', 'w']);
    }
  } else {
    gryta(28, 47);
    if (ruta === 'ropar') {
      arm(13, 34 + y, 12, 26 + y);
      arm(43, 34 + y, 44, 26 + y);
      d.text(GRODA, 39, 16 + y).text(GRODA, 8, 16 + y);
    } else {
      arm(13, 34 + y, 18, 46 + y);
      arm(43, 34 + y, 38, 46 + y);
      d.streck(38, 40 + y, 32, 52 + y, 'd', 2);
    }
  }
  return d.kontur();
}

function gryta(): Duk {
  const d = new Duk(20, 19).origo(2, 3);
  d.oval(8, 8, 7, 6, ['k', 'K', 'l', 'm']).ruta(1, 2, 15, 3, 'l').ruta(1, 2, 6, 1, 'm');
  return d.oval(8, 2, 6, 2, ['v', 'V', 'x', 'X']).kontur();
}

export function myrenFigurer(): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  for (const ruta of NACKENRUTOR) bilder.set(`nacken/${ruta}`, nacken(ruta));
  for (const ruta of ['ga0', 'ga1', 'ga2', 'ga3', 'varnar', 'anfall']) {
    bilder.set(`irrbloss/${ruta}`, irrbloss(ruta));
  }
  for (const ruta of MYRKARINGRUTOR) bilder.set(`myrkaring/${ruta}`, myrkaring(ruta));
  bilder.set('not', new Duk(6, 9).text(NOT));
  bilder.set('groda', new Duk(9, 10).text(GRODA, 1, 1).kontur());
  const gnista = new Duk(9, 9)
    .oval(4, 4, 2.6, 2.6, SKALA.bloss)
    .oval(4, 4, 1, 1, ['w', 'w', 'w', 'w']);
  bilder.set('blossgnista', gnista.kontur('q'));
  bilder.set('gryta', gryta());
  bilder.set('gyttja/stor', gyttja(36, 15)).set('gyttja/liten', gyttja(23, 10));
  bilder.set('bjork/0', bjork(0)).set('bjork/1', bjork(1));
  bilder.set('rotvalta/0', rotvalta());
  return bilder;
}

export function myrenBakgrund(): Map<string, Bild> {
  return new Map<string, Bild>([
    ['mark', mark()],
    ['kant', kant()],
    ['krontak', skuggor('p', 90, 0.56)],
    ['dimma', dimma(105, 165)],
  ]);
}
