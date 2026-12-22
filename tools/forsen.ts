import type { Farg, Skala } from './farger.ts';
import { SKALA } from './farger.ts';
import { gran, mjuktBrus, skuggor } from './granskogen.ts';
import type { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';

const TAU = Math.PI * 2;

function mark(): Duk {
  const w = 240;
  const h = 320;
  const d = new Duk(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const vrid = Math.sin((y / h) * TAU * 2 + x / 26) * 7;
      const ton =
        mjuktBrus(x + vrid, y, 20, h, 101) * 0.6 + mjuktBrus(x + vrid, y, 8, h, 102) * 0.4;
      const strimma = mjuktBrus((x + vrid) * 2.4, y, 32, h, 103);
      let farg: Farg = ton > 0.6 ? 'P' : 'E';
      if (ton > 0.5 && ton <= 0.6 && (x + y) % 2 === 0) farg = 'P';
      if (strimma > 0.8 && ton > 0.42) farg = 'O';
      d.punkt(x, y, farg);
    }
  }
  // Stenar under ytan
  for (let i = 0; i < 20; i++) {
    const x = 30 + brus(i, 1, 104) * 180;
    const y = brus(i, 2, 104) * h;
    const r = 4 + brus(i, 3, 104) * 6;
    for (const dy of [-h, 0]) d.oval(x, y + dy, r, r * 0.7, ['t', 'E', 'E', 'P']);
  }
  return d;
}

/** Skum som rör sig med strömmen ovanpå vattnet. */
function skum(): Duk {
  const w = 240;
  const h = 240;
  const d = new Duk(w, h);
  for (let i = 0; i < 46; i++) {
    const x = brus(i, 1, 105) * w;
    const y = brus(i, 2, 105) * h;
    const langd = 6 + brus(i, 3, 105) * 18;
    const farg: Farg = i % 3 === 0 ? 'M' : i % 3 === 1 ? 'N' : 'O';
    for (let k = 0; k < langd; k++) {
      const px = (x + k) % w;
      const py = (y + Math.round(Math.sin(k / 4 + i) * 1.4) + h) % h;
      if (brus(k, i, 106) > 0.18) d.punkt(px, py, farg);
    }
  }
  return d;
}

function kant(): Duk {
  const w = 240;
  const h = 400;
  const d = new Duk(w, h);
  const strand = (y: number, sida: number): number =>
    20 + Math.sin((y / h) * TAU * 3 + sida * 2) * 4 + Math.sin((y / h) * TAU * 7 + sida) * 2.5;
  for (const sida of [0, 1]) {
    for (let y = 0; y < h; y++) {
      const bredd = strand(y, sida);
      for (let x = 0; x < bredd + 5; x++) {
        const px = sida ? w - 1 - x : x;
        const n = brus(x, y, 107 + sida);
        if (x > bredd + 2) d.punkt(px, y, n > 0.35 ? 'M' : 'N');
        else if (x > bredd) d.punkt(px, y, n > 0.5 ? 'N' : 'O');
        else if (x > bredd - 6) d.punkt(px, y, n > 0.7 ? 'o' : n > 0.3 ? 'm' : 'l');
        else d.punkt(px, y, n > 0.8 ? 'V' : n > 0.12 ? 'v' : 'u');
      }
    }
    for (let i = 0; i < 13; i++) {
      const y = (i / 13) * h + brus(i, sida, 108) * 14;
      const x = strand(y, sida) - 3;
      const r = 4 + brus(i, sida, 109) * 4;
      for (const dy of [-h, 0]) {
        d.oval(sida ? w - 1 - x : x, y + dy, r, r * 0.8, SKALA.sten);
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    const vanster = i % 2 === 0;
    const b = 24 + Math.floor(brus(i, 1, 110) * 10);
    const bild = gran(b, Math.round(b * 1.5), i + 40);
    const ut = brus(i, 2, 110) * 8;
    const x = vanster ? -b * 0.62 - ut + 4 : w - b * 0.42 + ut - 4;
    for (const dy of [-h, 0, h]) d.klistra(bild, Math.round(x), Math.round((i / 14) * h + dy));
  }
  return d;
}

/** En ring av skum där något bryter ytan. */
function ring(d: Duk, cx: number, cy: number, rx: number, ry: number, fro: number): void {
  for (let i = 0; i < 70; i++) {
    const v = (i / 70) * TAU;
    if (brus(i >> 1, fro, 111) < 0.2) continue;
    d.punkt(cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, i % 4 ? 'M' : 'N');
  }
}

/** Vattnet runt älgen när den simmar. Läggs ovanpå kroppen men under kungen. */
export function simskum(ruta: number): Duk {
  const d = new Duk(68, 80).origo(6, 6);
  for (let y = 26; y <= 66; y++) {
    for (let x = 8; x <= 47; x++) {
      const nx = (x - 27.5) / 17;
      const ny = (y - 46) / 20;
      const r = nx * nx + ny * ny;
      if (r > 1 || r < 0.34) continue;
      const n = brus(x, y + ruta * 7, 112);
      if (r > 0.8) {
        if (n > 0.3) d.punkt(x, y, n > 0.6 ? 'M' : 'N');
      } else if (r > 0.5) d.punkt(x, y, n > 0.8 ? 'N' : n > 0.45 ? 'O' : 'P');
      else if ((x + y + ruta) % 2 === 0) d.punkt(x, y, 'P');
    }
  }
  // Kölvatten
  for (let k = 0; k < 9; k++) {
    if ((k + ruta) % 3 === 0) continue;
    d.punkt(13 - k * 0.5, 60 + k, 'N').punkt(42 + k * 0.5, 60 + k, 'N');
    d.punkt(12 - k * 0.5, 60 + k, 'M').punkt(43 + k * 0.5, 60 + k, 'M');
  }
  return d;
}

const GADDA: Skala = ['u', 'v', 'V', 'X'];

/** Jättegäddan sedd uppifrån, med nosen nedåt. */
function gadda(ruta: string): Duk {
  const d = new Duk(38, 48).origo(9, 4);
  if (ruta.startsWith('gomd')) {
    const s = ruta === 'gomd1' ? 1 : 0;
    d.oval(10 + s, 18, 5, 15, ['E', 'E', 'E', 'E']).oval(10 + s, 30, 4, 6, ['E', 'E', 'E', 'E']);
    d.yta(
      [
        [9, 13],
        [11, 4 + s],
        [13, 13],
      ],
      ['l', 'm', 'v', 'V'],
    );
    ring(d, 10.5, 13, 7 + s * 2, 3 + s, 1 + s);
    return d;
  }
  if (ruta === 'varnar') {
    // Bara huvudet sticker upp, med öppet gap.
    d.oval(10, 20, 7, 9, GADDA);
    d.oval(10, 28, 6, 8, ['r', 'r', 'R', 'R']);
    d.yta(
      [
        [4, 22],
        [3, 36],
        [7, 30],
      ],
      GADDA,
    ).yta(
      [
        [16, 22],
        [17, 36],
        [13, 30],
      ],
      GADDA,
    );
    for (const [x, y] of [
      [4, 27],
      [5, 31],
      [15, 27],
      [14, 31],
      [8, 23],
      [12, 23],
    ] as const) {
      d.ruta(x, y, 2, 2, 'w');
    }
    d.ruta(5, 16, 3, 3, 'y').ruta(12, 16, 3, 3, 'y').punkt(6, 17, 'k').punkt(13, 17, 'k');
    d.kontur();
    ring(d, 10.5, 15, 12, 6, 3);
    ring(d, 10.5, 15, 15, 8, 4);
    return d;
  }
  // Hela gäddan i luften
  d.yta(
    [
      [10, 4],
      [3, -2],
      [5, 6],
      [15, 6],
      [17, -2],
    ],
    GADDA,
  );
  d.oval(10, 17, 5.5, 14, GADDA);
  d.yta(
    [
      [5, 24],
      [15, 24],
      [12, 39],
      [8, 39],
    ],
    GADDA,
  );
  d.streck(10, 6, 10, 28, 'u');
  for (let i = 0; i < 9; i++) d.punkt(7 + (i % 3) * 3, 9 + i * 2, 'X');
  d.yta(
    [
      [4, 14],
      [-2, 19],
      [5, 19],
    ],
    ['h', 'S', 'S', 'S'],
  ).yta(
    [
      [16, 14],
      [22, 19],
      [15, 19],
    ],
    ['h', 'S', 'S', 'S'],
  );
  d.ruta(6, 27, 2, 2, 'y').ruta(12, 27, 2, 2, 'y').punkt(7, 28, 'k').punkt(12, 28, 'k');
  d.streck(8, 38, 12, 38, 'w').punkt(7, 35, 'w').punkt(13, 35, 'w');
  return d.kontur();
}

/** Flodtrollet: brett, blågrönt och med en sten i nävarna. */
function flodtroll(ruta: string): Duk {
  const d = new Duk(48, 54).origo(8, 14);
  const hud: Skala = ['E', 'P', 'Q', 'z'];
  const guppa = ruta === 'ga1' ? 1 : ruta === 'ga3' ? -1 : 0;
  const y = guppa;
  // Kropp
  d.oval(15.5, 23 + y, 12, 11, hud);
  d.oval(15.5, 26 + y, 7, 7, ['P', 'O', 'N', 'N']);
  for (let i = 0; i < 6; i++)
    d.streck(5 + i * 4, 16 + y, 4 + i * 4, 20 + y + (i % 3), i % 2 ? 'V' : 'v', 2);
  const arm = (x1: number, y1: number, x2: number, y2: number): void => {
    d.streck(x1, y1, x2, y2, 'P', 6)
      .streck(x1, y1 - 1, x2, y2 - 1, 'Q', 3)
      .oval(x2, y2, 3.6, 3.4, hud);
  };
  const block = (cx: number, cy: number): void => {
    d.oval(cx, cy, 9, 7, SKALA.sten)
      .streck(cx - 3, cy - 2, cx + 1, cy + 2, 'l')
      .punkt(cx + 4, cy - 3, 'w');
  };
  if (ruta === 'varnar') {
    block(15.5, -6);
    arm(5, 18, 7, -1);
    arm(26, 18, 24, -1);
  } else if (ruta === 'anfall') {
    arm(5, 18, 3, 30);
    arm(26, 18, 28, 30);
  } else {
    arm(5, 18 + y, 1, 26 + y);
    arm(26, 18 + y, 30, 26 + y);
  }
  // Huvud med stor näsa och sjögräs
  d.oval(15.5, 10 + y, 9, 8, hud);
  d.yta(
    [
      [6, 9 + y],
      [2, 5 + y],
      [8, 6 + y],
    ],
    hud,
  ).yta(
    [
      [25, 9 + y],
      [29, 5 + y],
      [23, 6 + y],
    ],
    hud,
  );
  d.yta(
    [
      [7, 6 + y],
      [15, -1 + y],
      [24, 6 + y],
      [20, 4 + y],
      [15, 5 + y],
      [10, 4 + y],
    ],
    ['u', 'v', 'V', 'V'],
  );
  d.streck(7, 6 + y, 5, 13 + y, 'v', 2).streck(24, 6 + y, 26, 13 + y, 'v', 2);
  d.ruta(9, 8 + y, 4, 3, 'Y')
    .ruta(18, 8 + y, 4, 3, 'Y')
    .ruta(11, 9 + y, 2, 2, 'k')
    .ruta(18, 9 + y, 2, 2, 'k');
  if (ruta === 'varnar') d.streck(8, 6, 13, 8, 'E', 2).streck(23, 6, 18, 8, 'E', 2);
  d.oval(15.5, 12 + y, 3.4, 3, ['P', 'O', 'z', 'N']);
  d.streck(10, 16 + y, 21, 16 + y, 'k')
    .punkt(11, 15 + y, 'w')
    .punkt(20, 15 + y, 'w')
    .punkt(20, 14 + y, 'w');
  d.kontur();
  ring(d, 15.5, 33, 15, 4, guppa + 5);
  ring(d, 15.5, 34, 12, 3, guppa + 8);
  return d;
}

export const SJOORMRUTOR = [
  'sta0',
  'sta1',
  'dyker',
  'spottar',
  'laddar',
  'rusar0',
  'rusar1',
] as const;
const FJALL: Skala = ['t', 'P', 'Q', 'z'];
const BUK: Skala = ['G', 'y', 'F', 'F'];

/** Sjöormen reser halsen ur forsen. */
function sjoorm(ruta: (typeof SJOORMRUTOR)[number]): Duk {
  const d = new Duk(84, 92).origo(14, 12);
  const mx = 27.5;
  if (ruta === 'dyker') {
    // Bara ryggens bågar och en virvel syns.
    for (const [x, r] of [
      [2, 9],
      [27, 12],
      [53, 9],
    ] as const) {
      d.oval(x, 44, r, r, FJALL).ruta(x - r - 1, 46, r * 2 + 3, r + 2, 'P');
      for (let i = -2; i <= 2; i++)
        d.yta(
          [
            [x + i * 4 - 2, 37],
            [x + i * 4, 31],
            [x + i * 4 + 2, 37],
          ],
          ['r', 's', 's', 'S'],
        );
    }
    for (let y = 46; y < 62; y++) for (let x = -14; x < 70; x++) d.set(x + 14, y + 12, null);
    d.kontur();
    for (const [x, r] of [
      [2, 12],
      [27, 16],
      [53, 12],
    ] as const)
      ring(d, x, 46, r, 3, r);
    return d;
  }
  const rusar = ruta === 'rusar0' || ruta === 'rusar1';
  const s = ruta === 'sta1' ? 1.5 : ruta === 'rusar1' ? -2 : 0;
  const hy = rusar ? 34 : ruta === 'laddar' ? 8 : 18;
  const sid = ruta === 'laddar' ? 0 : s;
  // Slingor bakom halsen
  for (const x of [4, 51]) {
    d.oval(x, 58, 9, 11, FJALL);
    for (let i = -1; i <= 1; i++)
      d.yta(
        [
          [x + i * 5 - 2, 50],
          [x + i * 5, 44],
          [x + i * 5 + 2, 50],
        ],
        ['r', 's', 's', 'S'],
      );
  }
  // Halsen
  for (let y = hy; y < 66; y++) {
    const del = (y - hy) / (66 - hy);
    const x = mx + Math.sin(del * Math.PI * 1.3) * (rusar ? 3 : 6) * (s >= 0 ? 1 : -1) + sid;
    const halv = 8 + del * 5;
    for (let k = -halv; k <= halv; k++) {
      const nx = k / halv;
      const buk = Math.abs(nx) < 0.45;
      const skala = buk ? BUK : FJALL;
      const ljus = Math.max(0, Math.min(3, Math.floor((0.72 - nx * 0.42) * 4)));
      const rand = buk && y % 4 === 0;
      const fjall = !buk && (Math.round(k) + y * 2) % 5 === 0;
      d.punkt(x + k, y, rand ? 'G' : fjall ? 't' : (skala[ljus] ?? 'Q'));
    }
  }
  // Fenkam
  const kam: Skala = ['r', 's', 's', 'S'];
  d.yta(
    [
      [mx - 12 + sid, hy + 4],
      [mx - 27 + sid, hy - 12],
      [mx - 24 + sid, hy + 2],
      [mx - 26 + sid, hy + 13],
      [mx - 11 + sid, hy + 14],
    ],
    kam,
  );
  d.yta(
    [
      [mx + 12 + sid, hy + 4],
      [mx + 27 + sid, hy - 12],
      [mx + 24 + sid, hy + 2],
      [mx + 26 + sid, hy + 13],
      [mx + 11 + sid, hy + 14],
    ],
    kam,
  );
  for (const t of [-1, 1]) {
    d.streck(mx + t * 12 + sid, hy + 6, mx + t * 25 + sid, hy - 9, 'r').streck(
      mx + t * 12 + sid,
      hy + 9,
      mx + t * 24 + sid,
      hy + 11,
      'r',
    );
  }
  // Huvud
  d.oval(mx + sid, hy + 4, 14, 12, FJALL);
  d.yta(
    [
      [mx - 10 + sid, hy + 6],
      [mx + 10 + sid, hy + 6],
      [mx + 8 + sid, hy + 23],
      [mx - 8 + sid, hy + 23],
    ],
    FJALL,
  );
  d.yta(
    [
      [mx - 3 + sid, hy - 7],
      [mx + sid, hy - 18],
      [mx + 3 + sid, hy - 7],
    ],
    SKALA.guld,
  );
  d.yta(
    [
      [mx - 9 + sid, hy - 5],
      [mx - 10 + sid, hy - 14],
      [mx - 4 + sid, hy - 7],
    ],
    SKALA.guld,
  );
  d.yta(
    [
      [mx + 9 + sid, hy - 5],
      [mx + 10 + sid, hy - 14],
      [mx + 4 + sid, hy - 7],
    ],
    SKALA.guld,
  );
  d.ruta(mx - 10.5 + sid, hy + 1, 6, 5, 'Y').ruta(mx + 5.5 + sid, hy + 1, 6, 5, 'Y');
  d.ruta(mx - 7.5 + sid, hy + 1, 2, 5, 'k').ruta(mx + 6.5 + sid, hy + 1, 2, 5, 'k');
  d.streck(mx - 12 + sid, hy - 2, mx - 4 + sid, hy + 1, 't', 2).streck(
    mx + 12 + sid,
    hy - 2,
    mx + 4 + sid,
    hy + 1,
    't',
    2,
  );
  d.punkt(mx - 3 + sid, hy + 14, 'k').punkt(mx + 3 + sid, hy + 14, 'k');
  if (ruta === 'spottar' || rusar) {
    d.oval(mx + sid, hy + 24, 8.5, 7, ['r', 'r', 'R', 'R']);
    for (const t of [-6, -2, 2, 6])
      d.yta(
        [
          [mx + t - 1 + sid, hy + 18],
          [mx + t + 1 + sid, hy + 18],
          [mx + t + sid, hy + 23],
        ],
        'w',
      );
    if (ruta === 'spottar') d.oval(mx + sid, hy + 27, 4.5, 4.5, SKALA.is);
  } else {
    d.streck(mx - 7 + sid, hy + 20, mx + 7 + sid, hy + 20, 'k')
      .punkt(mx - 6 + sid, hy + 21, 'w')
      .punkt(mx + 6 + sid, hy + 21, 'w');
  }
  // Skäggtrådar
  d.streck(mx - 8 + sid, hy + 18, mx - 16 + sid, hy + 27, 'y').streck(
    mx + 8 + sid,
    hy + 18,
    mx + 16 + sid,
    hy + 27,
    'y',
  );
  // Allt nedanför ytan döljs
  for (let y = 65; y < 80; y++) for (let x = -14; x < 70; x++) d.set(x + 14, y + 12, null);
  d.kontur();
  ring(d, mx, 64, 17, 5, ruta.length);
  ring(d, 4, 65, 11, 3, 5);
  ring(d, 51, 65, 11, 3, 6);
  return d;
}

/** Stjärten som sveper tvärs över hela forsen. */
function svans(): Duk {
  const d = new Duk(280, 54).origo(4, 6);
  for (let x = 0; x < 270; x++) {
    const del = x / 270;
    const halv = 15 * Math.min(1, (1 - del) * 2.2 + 0.12);
    const my = 21 + Math.sin(x / 23) * 4;
    for (let k = -halv; k <= halv; k++) {
      const ny = k / halv;
      const buk = ny > 0.5;
      const skala = buk ? BUK : FJALL;
      const ljus = Math.max(0, Math.min(3, Math.floor((0.7 - ny * 0.5) * 4)));
      const fjall = !buk && (x * 2 + Math.round(k) * 3) % 9 === 0;
      d.punkt(x, my + k, fjall ? 't' : (skala[ljus] ?? 'Q'));
    }
    if (x % 12 === 0 && x < 230) {
      d.yta(
        [
          [x - 4, my - halv + 1],
          [x + 3, my - halv - 8],
          [x + 5, my - halv + 1],
        ],
        ['r', 's', 's', 'S'],
      );
    }
  }
  d.yta(
    [
      [256, 21],
      [274, 6],
      [269, 21],
      [274, 36],
    ],
    ['r', 's', 's', 'S'],
  );
  d.kontur();
  for (let x = 0; x < 270; x += 2)
    if (brus(x, 1, 113) > 0.3)
      d.punkt(x, 40 + Math.sin(x / 9) * 2, 'M').punkt(x + 1, 41 + Math.sin(x / 9) * 2, 'N');
  return d;
}

function forssten(): Duk {
  const d = new Duk(42, 36).origo(5, 4);
  d.oval(15, 13, 13, 10, SKALA.sten).oval(9, 9, 6, 4, ['o', 'p', 'p', 'w']);
  d.streck(16, 5, 20, 13, 'l')
    .streck(20, 13, 18, 18, 'l')
    .ruta(6, 6, 5, 2, 'V')
    .ruta(8, 5, 4, 1, 'x');
  for (let y = 21; y < 30; y++) for (let x = -5; x < 37; x++) d.set(x + 5, y + 4, null);
  d.kontur();
  ring(d, 15, 20, 17, 5, 2);
  ring(d, 15, 21, 14, 4, 3);
  return d;
}

function flotte(ruta: number): Duk {
  const d = new Duk(66, 30).origo(4, 4);
  for (let i = 0; i < 4; i++) {
    const y = i * 5;
    for (let x = 0; x < 56; x++) {
      for (let k = 0; k < 5; k++) {
        const farg: Farg =
          k === 0 ? 'e' : k === 4 ? 'b' : brus(x >> 2, i * 5 + k + ruta, 114) > 0.8 ? 'b' : 'd';
        d.punkt(x, y + k, farg);
      }
    }
    d.oval(1, y + 2, 1.8, 2, ['e', 'f', 'f', 'F']).oval(55, y + 2, 1.8, 2, ['e', 'f', 'f', 'F']);
  }
  for (const x of [11, 43]) d.ruta(x, -1, 3, 21, 'F').ruta(x + 2, -1, 1, 21, 'e');
  d.kontur();
  ring(d, 27.5, 10, 31, 13, 9 + ruta);
  return d;
}

/** Figurer och hinder i Vilda forsen. */
export function forsenFigurer(): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  for (const ruta of ['gomd0', 'gomd1', 'varnar', 'anfall'])
    bilder.set(`gadda/${ruta}`, gadda(ruta));
  for (const ruta of ['ga0', 'ga1', 'ga2', 'ga3', 'varnar', 'anfall']) {
    bilder.set(`flodtroll/${ruta}`, flodtroll(ruta));
  }
  for (const ruta of SJOORMRUTOR) bilder.set(`sjoorm/${ruta}`, sjoorm(ruta));
  bilder.set('svans', svans());
  bilder.set('forssten/0', forssten());
  bilder.set('flotte/0', flotte(0)).set('flotte/1', flotte(1));
  const block = new Duk(24, 22).origo(2, 2).oval(9, 8, 8.5, 7.5, SKALA.sten);
  bilder.set(
    'stenblock',
    block.streck(6, 5, 10, 10, 'l').streck(10, 10, 9, 14, 'l').punkt(12, 4, 'w').kontur(),
  );
  const klot = new Duk(12, 12).oval(5.5, 5.5, 4, 4, SKALA.is).punkt(4, 4, 'w').punkt(5, 3, 'w');
  bilder.set('vattenklot', klot.kontur('E'));
  return bilder;
}

export function forsenBakgrund(): Map<string, Bild> {
  return new Map<string, Bild>([
    ['mark', mark()],
    ['kant', kant()],
    ['krontak', skuggor('w', 120, 0.62)],
    ['skum', skum()],
  ]);
}
