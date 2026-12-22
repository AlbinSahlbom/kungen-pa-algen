import type { Farg } from './farger.ts';
import { SKALA } from './farger.ts';
import { gran } from './granskogen.ts';
import type { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';
import { ordPixlar } from './typsnitt.ts';

const W = 240;
const H = 400;

/** Övergång mellan två färger med rutmönster i stället för mellantoner. */
function toning(d: Duk, y1: number, y2: number, fran: Farg, till: Farg): void {
  for (let y = y1; y < y2; y++) {
    const del = (y - y1) / (y2 - y1);
    for (let x = 0; x < d.w; x++) {
      const troskel = [0.125, 0.625, 0.875, 0.375][(x % 2) + (y % 2) * 2] ?? 0.5;
      d.punkt(x, y, del > troskel ? till : fran);
    }
  }
}

function borg(d: Duk, x: number, y: number): void {
  const mur = (bx: number, by: number, w: number, h: number): void => {
    d.ruta(bx, by, w, h, 'l').ruta(bx, by, 2, h, 'm');
    for (let i = 0; i < w; i += 4) d.ruta(bx + i, by - 2, 2, 2, 'l');
  };
  mur(x, y + 16, 44, 18);
  mur(x + 4, y + 4, 9, 30);
  mur(x + 31, y + 6, 9, 28);
  mur(x + 16, y - 6, 12, 40);
  d.yta(
    [
      [x + 15, y - 8],
      [x + 22, y - 22],
      [x + 29, y - 8],
    ],
    ['j', 'j', 'J', 'J'],
  );
  d.yta(
    [
      [x + 3, y + 2],
      [x + 8, y - 9],
      [x + 14, y + 2],
    ],
    ['j', 'j', 'J', 'J'],
  );
  d.yta(
    [
      [x + 30, y + 4],
      [x + 35, y - 7],
      [x + 41, y + 4],
    ],
    ['j', 'j', 'J', 'J'],
  );
  d.ruta(x + 21, y - 28, 1, 6, 'o').ruta(x + 22, y - 28, 5, 3, 's');
  for (const [fx, fy] of [
    [21, 2],
    [8, 12],
    [35, 13],
    [21, 12],
  ] as const) {
    d.ruta(x + fx, y + fy, 2, 3, 'y');
  }
  d.ruta(x + 19, y + 26, 6, 8, 'n');
}

function titel(): Duk {
  const d = new Duk(W, H);
  d.ruta(0, 0, W, 60, 'n');
  toning(d, 60, 110, 'n', 't');
  toning(d, 110, 170, 't', 'q');
  toning(d, 170, 215, 'q', 'Q');
  for (let i = 0; i < 70; i++) {
    const y = brus(i, 2, 60) * 130;
    d.punkt(brus(i, 1, 60) * W, y, brus(i, 3, 60) > 0.75 ? 'w' : 'm');
  }
  d.oval(196, 128, 17, 17, ['f', 'F', 'F', 'w']).oval(190, 124, 3, 3, ['f', 'f', 'f', 'f']);
  d.oval(201, 134, 4, 3, ['f', 'f', 'f', 'f']);
  // Berg, borg och skog i lager
  d.yta(
    [
      [-10, 220],
      [30, 160],
      [62, 196],
      [100, 166],
      [140, 220],
    ],
    ['q', 'q', 'q', 'm'],
  );
  d.yta(
    [
      [120, 220],
      [176, 178],
      [240, 206],
      [250, 220],
    ],
    ['q', 'q', 'q', 'q'],
  );
  borg(d, 18, 158);
  d.oval(38, 214, 60, 24, ['t', 't', 'q', 'q']);
  for (let x = -8; x < W + 8; x += 9) {
    const h = 22 + brus(x, 1, 61) * 16;
    d.yta(
      [
        [x - 7, 232],
        [x, 232 - h],
        [x + 7, 232],
      ],
      't',
    );
  }
  d.ruta(0, 230, W, H - 230, 't');
  for (let i = 0; i < 7; i++) {
    const x = [-14, 14, 34, 176, 196, 214, 228][i] ?? 0;
    const bredd = 32 + brus(i, 4, 61) * 12;
    d.klistra(
      gran(Math.round(bredd), Math.round(bredd * 1.7), i + 5),
      x,
      252 - Math.round(bredd * 1.7),
    );
  }
  // Gläntan där älgen står
  d.oval(120, 262, 150, 20, ['u', 'u', 'v', 'v']);
  d.ruta(0, 262, W, H - 262, 'u');
  toning(d, 262, 300, 'u', 't');
  toning(d, 300, 360, 't', 'n');
  d.ruta(0, 360, W, H - 360, 'n');
  for (let i = 0; i < 60; i++) {
    const x = brus(i, 5, 61) * W;
    const y = 250 + brus(i, 6, 61) * 40;
    d.streck(x, y, x + 1, y - 3, i % 3 ? 'V' : 'x').punkt(x + 2, y - 1, 'V');
  }
  return d;
}

function logotyp(): Duk {
  const d = new Duk(200, 84);
  const skriv = (ord: string, y0: number, skala: number): void => {
    const pixlar = ordPixlar(ord);
    const bredd = (Math.max(...pixlar.map(({ x }) => x)) + 1) * skala;
    const x0 = Math.round((200 - bredd) / 2);
    const farger: readonly Farg[] = ['Y', 'Y', 'Y', 'Y', 'y', 'y', 'y', 'G', 'G'];
    for (const { x, y } of pixlar) d.ruta(x0 + x * skala, y0 + y * skala, skala, skala, 'r');
    for (const { x, y } of pixlar) {
      d.ruta(x0 + x * skala, y0 + y * skala - 2, skala, skala, farger[y] ?? 'y');
    }
  };
  skriv('KUNGEN', -3, 5);
  skriv('PÅ ÄLGEN', 47, 4);
  return d.kontur('k').kontur('k');
}

function stall(): Duk {
  const d = new Duk(W, H);
  for (let x = 0; x < W; x++) {
    const brada = Math.floor(x / 16);
    for (let y = 0; y < H; y++) {
      const fog = x % 16 === 0;
      const adra = brus(x, Math.floor(y / 14), 70 + brada) > 0.9;
      d.punkt(x, y, fog ? 'K' : adra ? 'K' : brus(brada, 0, 71) > 0.5 ? 'a' : 'K');
      if (!fog && !adra && brus(brada, 0, 71) <= 0.5) d.punkt(x, y, y % 2 && x % 2 ? 'K' : 'a');
    }
  }
  // Bjälkar
  d.ruta(0, 20, W, 7, 'b').ruta(0, 20, W, 1, 'c').ruta(0, 26, W, 1, 'K');
  for (const x of [4, 226]) d.ruta(x, 20, 10, 118, 'b').ruta(x, 20, 1, 118, 'c');
  // Fönster med natthimmel
  d.ruta(178, 38, 38, 34, 'c').ruta(181, 41, 32, 28, 'q');
  d.oval(203, 50, 5, 5, SKALA.vitt).punkt(188, 46, 'w').punkt(192, 60, 'w').punkt(208, 64, 'w');
  d.ruta(196, 41, 2, 28, 'c').ruta(181, 54, 32, 2, 'c');
  // Lykta
  d.streck(38, 27, 38, 38, 'K').oval(38, 48, 13, 13, ['b', 'b', 'c', 'c']);
  d.ruta(33, 38, 11, 2, 'G').ruta(34, 40, 9, 13, 'g').ruta(35, 41, 7, 11, 'y');
  d.oval(38, 47, 2, 3.5, ['y', 'Y', 'w', 'w']).ruta(33, 53, 11, 2, 'G');
  // Sköld och hästsko på väggen
  d.streck(20, 70, 20, 82, 'o', 2).streck(28, 70, 28, 82, 'o', 2).oval(24, 83, 5, 3, SKALA.stal);
  // Hö på golvet
  d.ruta(0, 128, W, 10, 'g');
  for (let i = 0; i < 420; i++) {
    const x = brus(i, 1, 72) * W;
    const y = 124 + brus(i, 2, 72) * 14;
    d.streck(
      x,
      y,
      x + 5 * (brus(i, 3, 72) - 0.5) * 2,
      y - 2,
      (['G', 'y', 'g'] as const)[i % 3] ?? 'G',
    );
  }
  d.oval(214, 126, 24, 14, ['g', 'G', 'G', 'y']);
  for (let i = 0; i < 80; i++) {
    const x = 194 + brus(i, 4, 72) * 42;
    const y = 114 + brus(i, 5, 72) * 22;
    d.streck(x, y, x + 4, y - 2, i % 2 ? 'y' : 'G');
  }
  d.ruta(0, 138, W, H - 138, 'n');
  return d;
}

function karta(): Duk {
  const d = new Duk(W, H);
  d.ruta(0, 0, W, H, 'n');
  for (let y = 22; y < 292; y++) {
    const v = 5 + Math.floor(brus(0, Math.floor(y / 3), 80) * 3);
    const h = 5 + Math.floor(brus(1, Math.floor(y / 3), 80) * 3);
    for (let x = v; x < W - h; x++) {
      const vid = x - v < 2 || W - h - x < 3 || y < 24 || y > 289;
      const flack = brus(x, y, 81) > 0.97;
      d.punkt(x, y, vid ? 'd' : flack ? 'e' : 'f');
    }
  }
  const tall = (x: number, y: number, s: number): void => {
    d.klistra(gran(s, Math.round(s * 1.5), x), x, y);
  };
  // 1 Granskogen
  for (const [x, y, s] of [
    [14, 236, 16],
    [26, 228, 18],
    [14, 262, 15],
    [30, 266, 14],
    [84, 262, 16],
    [96, 252, 14],
  ] as const)
    tall(x, y, s);
  // 2 Dimmiga myren
  for (const [x, y] of [
    [120, 270],
    [150, 276],
    [174, 262],
  ] as const) {
    d.oval(x, y, 11, 3, ['q', 'q', 'v', 'v']).streck(x - 6, y - 2, x - 7, y - 9, 'v');
    d.streck(x - 4, y - 2, x - 4, y - 8, 'v').ruta(x - 5, y - 10, 2, 4, 'c');
  }
  // 3 Vilda forsen
  for (let i = 0; i < 90; i++) {
    const x = 226 - i * 0.35 + Math.sin(i / 7) * 3;
    d.streck(x - 4, 150 + i, x + 3, 150 + i, i % 7 < 2 ? 'z' : 'Q');
  }
  // 4 Frusna sjön
  d.oval(120, 212, 30, 9, ['Q', 'z', 'z', 'w'])
    .streck(104, 210, 118, 215, 'w')
    .streck(118, 215, 126, 210, 'w');
  // 5 Övergivna gruvan
  d.yta(
    [
      [14, 146],
      [30, 118],
      [50, 146],
    ],
    ['b', 'c', 'd', 'e'],
  ).ruta(24, 134, 12, 12, 'k');
  d.ruta(22, 132, 16, 3, 'c').ruta(22, 132, 3, 14, 'c').ruta(35, 132, 3, 14, 'c');
  // 6 Norrskensfjället
  d.yta(
    [
      [52, 96],
      [74, 56],
      [98, 96],
    ],
    ['q', 'm', 'o', 'p'],
  );
  d.yta(
    [
      [67, 69],
      [74, 56],
      [82, 70],
      [78, 74],
      [73, 69],
      [70, 74],
    ],
    'w',
  );
  for (let x = 40; x < 100; x++) {
    const y = 46 + Math.sin(x / 7) * 4;
    d.streck(x, y, x, y + 6, x % 3 ? 'x' : 'V');
  }
  // 7 Trollberget
  d.yta(
    [
      [128, 104],
      [146, 72],
      [156, 72],
      [178, 104],
    ],
    ['K', 'a', 'b', 'c'],
  );
  d.ruta(146, 71, 11, 3, 's').streck(150, 73, 147, 86, 's', 2).streck(154, 73, 160, 90, 'S', 1);
  d.oval(152, 60, 7, 5, ['l', 'm', 'm', 'o']).oval(158, 52, 5, 4, ['l', 'm', 'm', 'o']);
  // 8 Den stulna borgen
  const slott = new Duk(48, 70);
  borg(slott, 1, 32);
  d.klistra(slott.kontur(), 188, 22);
  // Kompassros
  d.streck(24, 34, 24, 54, 'c')
    .streck(14, 44, 34, 44, 'c')
    .oval(24, 44, 3, 3, ['R', 's', 's', 'S']);
  d.yta(
    [
      [22, 40],
      [24, 32],
      [26, 40],
    ],
    's',
  );
  return d;
}

/** Bakgrunder till menyerna. */
export function scener(): Map<string, Bild> {
  return new Map<string, Bild>([
    ['bakgrund-titel', titel()],
    ['bakgrund-stall', stall()],
    ['bakgrund-karta', karta()],
    ['logotyp', logotyp()],
  ]);
}
