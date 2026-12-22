import type { Farg, Skala } from './farger.ts';
import { SKALA } from './farger.ts';
import type { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';

/** Kungen på älgen sedd bakifrån och uppifrån, som i spelet. Mitten ligger vid x = 27,5. */
const W = 68;
const H = 80;
const NIVAER = [0, 1, 2, 3, 4, 5] as const;
const duk = (): Duk => new Duk(W, H).origo(6, 6);

/** Rustningens och handskens material per nivå: tyg, läder, nitat läder, järn, stål och guld. */
export const MATERIAL: readonly Skala[] = [
  SKALA.mantel,
  ['b', 'c', 'd', 'e'],
  ['b', 'c', 'd', 'f'],
  ['l', 'm', 'o', 'p'],
  ['m', 'o', 'p', 'w'],
  SKALA.guld,
];

const HOVFARG: readonly [Farg, Farg][] = [
  ['K', 'K'],
  ['l', 'm'],
  ['m', 'o'],
  ['o', 'p'],
  ['G', 'y'],
  ['y', 'Y'],
];

function ben(niva: number, ruta: string): Duk {
  const d = duk();
  const [mork, ljus] = HOVFARG[niva] ?? ['K', 'K'];
  const ett = (x1: number, y1: number, x2: number, y2: number): void => {
    d.streck(x1, y1, x2, y2, 'a', 4).streck(x1, y1, x2, y2, 'c', 2);
    const fram = y2 < y1 ? -1 : 1;
    d.ruta(Math.round(x2) - 2, Math.round(y2) + (fram < 0 ? -3 : 0), 4, 4, mork);
    d.ruta(Math.round(x2) - 1, Math.round(y2) + (fram < 0 ? -3 : 0), 2, 2, ljus);
  };
  // Framben vänster och höger, bakben vänster och höger: hur långt ut varje ben når.
  const steg: Record<string, readonly [number, number, number, number]> = {
    '0': [7, 1, 2, 8],
    '1': [4, 4, 5, 5],
    '2': [1, 7, 8, 2],
    '3': [4, 4, 5, 5],
    rus0: [10, 8, 10, 8],
    rus1: [3, 4, 3, 4],
  };
  if (ruta === 'spret') {
    ett(20, 34, 9, 28);
    ett(35, 34, 46, 28);
    ett(20, 52, 9, 60);
    ett(35, 52, 46, 60);
  } else {
    const [a, b, c, e] = steg[ruta] ?? [4, 4, 4, 4];
    ett(20, 32, 17, 30 - a);
    ett(35, 32, 38, 30 - b);
    ett(20, 54, 17, 58 + c);
    ett(35, 54, 38, 58 + e);
  }
  return d.kontur();
}

function kropp(niva: number): Duk {
  const d = duk();
  const bredd = 10 + niva * 0.7;
  const skala = SKALA.pals;
  d.oval(27.5, 24, 6 + niva * 0.4, 8, skala);
  d.oval(27.5, 45, bredd, 17.5, skala);
  d.oval(27.5, 37, bredd + 0.6, 9, skala);
  d.oval(27.5, 62, 2.5, 3, ['c', 'd', 'e', 'f']);
  // Tjockare päls: tofsar längs sidorna som blir fler och ljusare.
  for (let i = 0; i < niva * 5; i++) {
    const y = 28 + Math.floor((i / (niva * 5)) * 32);
    const halv = bredd * Math.sqrt(Math.max(0, 1 - ((y - 45) / 18) ** 2));
    const langd = 1 + Math.round(brus(i, niva) * (0.6 + niva * 0.35));
    for (let t = 0; t <= langd; t++) {
      const farg: Farg = t === langd ? (niva > 3 ? 'f' : 'e') : 'd';
      d.punkt(27.5 - halv - t + 0.5, y + t, farg).punkt(27.5 + halv + t, y + t, farg);
    }
  }
  return d.kontur();
}

function huvud(): Duk {
  const d = duk();
  d.yta(
    [
      [24, 19],
      [17, 22],
      [15, 20],
      [19, 17],
    ],
    ['b', 'c', 'e', 'e'],
  );
  d.yta(
    [
      [31, 19],
      [38, 22],
      [40, 20],
      [36, 17],
    ],
    ['b', 'c', 'e', 'e'],
  );
  d.oval(27.5, 16, 5, 8, SKALA.pals);
  d.oval(27.5, 9.5, 3.8, 3.8, SKALA.ljuspals);
  d.punkt(26, 7, 'a').punkt(29, 7, 'a');
  return d.kontur();
}

function horn(niva: number): Duk {
  const d = duk();
  const n = niva;
  const cx = 14.5 - n * 0.7;
  const cy = 10.5 - n * 0.35;
  const rx = 4.5 + n * 0.8;
  const ry = 2.8 + n * 0.55;
  d.streck(24, 17, cx + 3, cy + 2, 'e', 3).streck(24, 16, cx + 3, cy + 1, 'f', 1);
  d.oval(cx, cy, rx, ry, SKALA.horn);
  const taggar = 3 + Math.ceil(n * 0.8);
  for (let i = 0; i < taggar; i++) {
    const v = Math.PI * (0.98 + (0.62 * i) / (taggar - 1));
    const langd = 2.5 + n * 0.45;
    const x = cx + Math.cos(v) * rx;
    const y = cy + Math.sin(v) * ry;
    d.streck(x, y, x + Math.cos(v) * langd, y + Math.sin(v) * langd - 0.8, 'f', n > 2 ? 2 : 1);
  }
  if (n >= 4) d.streck(cx + rx - 2, cy + ry - 1, cx + rx - 1, cy + ry + 1, 'y', 2);
  if (n === 5) d.streck(cx - rx + 2, cy + 1, cx + rx - 3, cy + 1, 'y');
  return d.spegla().kontur();
}

function seldon(niva: number): Duk {
  const d = duk();
  // Remmar som syns på båda sidor om manteln, med fler beslag för varje nivå.
  for (let i = 0; i < niva; i++) {
    const y = [54, 34, 48, 40, 58][i] ?? 54;
    const halv = i === 4 ? 8 : 10.5;
    d.streck(27.5 - halv, y, 27.5 + halv, y, niva > 3 ? 's' : 'R', 2);
    d.ruta(17 + (i === 4 ? 2 : 0), y - 1, 2, 3, 'y').ruta(37 - (i === 4 ? 2 : 0), y - 1, 2, 3, 'y');
  }
  if (niva >= 2) {
    // Tofsar som hänger längs sidorna.
    for (const x of [16, 38]) d.ruta(x, 55, 2, 2 + niva, 's').ruta(x, 55, 2, 1, 'Y');
  }
  return d;
}

function plym(niva: number): Duk {
  const d = duk();
  const hojd = 1 + niva;
  d.yta(
    [
      [27, 17],
      [25.5, 17 - hojd],
      [27.5, 14.5 - hojd * 1.4],
      [30, 17 - hojd],
      [28.5, 17],
    ],
    SKALA.mantel,
  );
  d.ruta(26, 17, 4, 2, 'y');
  return d.kontur();
}

function klocka(niva: number): Duk {
  const d = duk();
  const r = 1.4 + niva * 0.42;
  d.streck(21, 25, 34, 25, 'R', 2);
  d.oval(20.5 - niva * 0.3, 27.5, r, r + 0.4, SKALA.guld);
  d.punkt(20.5 - niva * 0.3, 28.5 + r, 'K');
  if (niva >= 3) d.oval(35 + niva * 0.3, 27.5, r - 0.8, r - 0.4, SKALA.guld);
  return d.kontur();
}

const SKOLD = [
  '1111111111',
  '1223333221',
  '1233333321',
  '1233443321',
  '1234444321',
  '1233443321',
  '.12333321.',
  '..123321..',
  '...1111...',
];
const SKOLDFARG: Record<number, Record<string, Farg>> = {
  3: { '1': 'l', '2': 'm', '3': 'o', '4': 'p' },
  4: { '1': 'y', '2': 'q', '3': 'Q', '4': 'w' },
  5: { '1': 'y', '2': 'R', '3': 's', '4': 'Y' },
};

function mantel(niva: number): Duk {
  const d = duk();
  // Sadeltäcke
  d.ruta(18, 44, 20, 9, 'q').ruta(18, 44, 20, 1, 'y').ruta(18, 52, 20, 1, 'y');
  // Manteln faller bakåt med hermelinkant.
  d.yta(
    [
      [23, 33],
      [32, 33],
      [36, 57],
      [19, 57],
    ],
    SKALA.mantel,
  );
  d.streck(25, 38, 23, 56, 'R').streck(30, 38, 32, 56, 'R').streck(27, 37, 27, 56, 'S');
  d.ruta(19, 57, 18, 2, 'w');
  for (let x = 20; x < 37; x += 4) d.punkt(x, 58, 'k');
  d.oval(27.5, 35, 7, 3, SKALA.vitt).punkt(24, 36, 'k').punkt(28, 37, 'k').punkt(32, 36, 'k');
  // Vänster arm håller tygeln.
  d.streck(21, 36, 18, 40, 's', 3).ruta(16, 40, 3, 3, 'H');
  if (niva > 0) {
    const skala = MATERIAL[niva] ?? SKALA.stal;
    const r = 2.8 + niva * 0.35;
    d.oval(20.5, 35, r + 0.6, r, skala).oval(34.5, 35, r + 0.6, r, skala);
    if (niva === 2) d.punkt(20, 34, 'y').punkt(35, 34, 'y').punkt(18, 36, 'y').punkt(37, 36, 'y');
    if (niva === 4) d.streck(18, 38, 23, 38, 'y').streck(32, 38, 37, 38, 'y');
    if (niva >= 3) d.text(SKOLD, 23, 40, SKOLDFARG[niva]);
    if (niva === 5) d.streck(22, 38, 19, 56, 'y').streck(33, 38, 36, 56, 'y');
  }
  return d.kontur();
}

/** En spira från handtaget i (x, y) i en viss vinkel. Används i handen och på ryggen. */
export function ritaSpira(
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
  d.streck(x, y, tx, ty, niva >= 3 ? 'y' : 'G', niva >= 4 ? 2 : 1);
  if (niva < 4) d.streck(x + 1, y, tx + 1, ty, 'g', 1);
  const r = 1.8 + niva * 0.42;
  d.oval(tx, ty, r, r, SKALA.guld);
  const sten: Skala = niva >= 5 ? ['Q', 'z', 'z', 'w'] : ['R', 's', 's', 'S'];
  if (niva >= 1) d.oval(tx, ty, r * 0.45, r * 0.45, sten);
  if (niva >= 2) {
    const ut = r + 1;
    d.punkt(tx + Math.sin(a) * ut, ty - Math.cos(a) * ut, 'Y');
    if (niva >= 3) {
      d.punkt(tx + Math.cos(a) * ut, ty + Math.sin(a) * ut, 'Y');
      d.punkt(tx - Math.cos(a) * ut, ty - Math.sin(a) * ut, 'Y');
    }
  }
}

export const RYGGVINKLAR: readonly (readonly number[])[] = [
  [],
  [-38],
  [-38, 38],
  [-56, -30, 38],
  [-56, -30, 30, 56],
  [-66, -44, -22, 36, 58],
];

function ryggspiror(niva: number): Duk {
  const d = duk();
  for (const vinkel of RYGGVINKLAR[niva] ?? []) ritaSpira(d, 27, 44, vinkel, 20, 1);
  return d.kontur();
}

function kista(niva: number): Duk {
  const d = duk();
  const w = 9 + niva * 1.6;
  const h = 6 + niva * 0.8;
  const x = Math.round(27.5 - w / 2);
  const y = Math.round(63 - h);
  const bredd = Math.round(w);
  const hojd = Math.round(h);
  d.ruta(x, y, bredd, hojd, 'c').ruta(x, y, bredd, 2, 'd');
  const beslag: Farg = niva >= 3 ? 'y' : 'o';
  d.ruta(x, y, 1, hojd, beslag).ruta(x + bredd - 1, y, 1, hojd, beslag);
  d.ruta(x, y + 2, bredd, 1, beslag).ruta(27, y + 2, 2, 3, 'Y');
  if (niva >= 4) {
    for (let i = 0; i < bredd - 2; i++) {
      const hog = brus(i, niva) > 0.45 ? 2 : 1;
      for (let j = 0; j < hog + (niva - 4); j++) d.punkt(x + 1 + i, y - 1 - j, j % 2 ? 'Y' : 'y');
    }
  }
  return d.kontur();
}

const HAND: readonly (readonly [number, number])[] = [
  [41, 32],
  [42, 41],
  [38, 24],
];

function arm(niva: number, pose: number): Duk {
  const d = duk();
  const [x, y] = HAND[pose] ?? [41, 32];
  d.streck(34, 36, x, y, 'R', 4).streck(34, 35, x, y - 1, 's', 3);
  if (niva === 0) {
    d.ruta(x - 1, y - 1, 4, 4, 'H').ruta(x - 1, y - 1, 2, 1, 'I');
  } else {
    const skala = MATERIAL[niva] ?? SKALA.stal;
    const r = 2 + niva * 0.3;
    d.oval(x + 0.5, y + 0.5, r, r, skala);
    d.oval(x - 1.5, y + 1.8, r * 0.8, r * 0.8, skala);
    if (niva >= 4) d.punkt(x + 1, y, 'Y').punkt(x - 1, y + 2, 's');
  }
  return d.kontur();
}

function spiraIHand(niva: number, pose: number): Duk {
  const d = duk();
  const [x, y] = HAND[pose] ?? [41, 32];
  if (pose === 0) ritaSpira(d, x + 1, y + 5, 4, 17 + niva, niva);
  else ritaSpira(d, x, y - 3, 152, 14 + niva, niva);
  return d.kontur();
}

function kunghuvud(): Duk {
  const d = duk();
  // Skägget är så stort att det syns på båda sidor även bakifrån.
  d.oval(21.8, 32.5, 2.8, 4, SKALA.vitt).oval(33.2, 32.5, 2.8, 4, SKALA.vitt);
  d.oval(27.5, 29, 6, 5, SKALA.vitt);
  d.streck(25, 29, 25, 33, 'p').streck(30, 29, 30, 33, 'p').streck(27, 30, 27, 33, 'o');
  return d.kontur();
}

const KRONA = [
  'Y....YY....Y',
  'yy..GyyG..yy',
  'yyG.yyyy.Gyy',
  'yssyyssyyssy',
  'yyyyyyyyyyyy',
  'YYyyyyyyyyGG',
  'GzGGsGGsGGzG',
  'gGGGGGGGGGGg',
];

function krona(): Duk {
  return duk().text(KRONA, 22, 19).kontur();
}

/** Spiran som flyger genom luften. */
function kastspira(niva: number): Duk {
  const d = new Duk(13, 26);
  ritaSpira(d, 6, 22, 0, 13 + niva * 0.6, niva);
  return d.kontur();
}

export function hjalte(): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  const lagg = (namn: string, bild: Bild): void => void bilder.set(`hjalte/${namn}`, bild);
  lagg('huvud', huvud());
  lagg('kunghuvud', kunghuvud());
  lagg('krona', krona());
  for (const n of NIVAER) {
    for (const ruta of ['0', '1', '2', '3', 'rus0', 'rus1', 'spret']) {
      lagg(`ben/${n}/${ruta}`, ben(n, ruta));
    }
    lagg(`kropp/${n}`, kropp(n));
    lagg(`horn/${n}`, horn(n));
    lagg(`mantel/${n}`, mantel(n));
    for (const pose of [0, 1, 2]) lagg(`arm/${n}/${pose}`, arm(n, pose));
    for (const pose of [0, 1]) lagg(`spira/${n}/${pose}`, spiraIHand(n, pose));
    bilder.set(`kastspira/${n}`, kastspira(n));
    if (n === 0) continue;
    lagg(`seldon/${n}`, seldon(n));
    lagg(`plym/${n}`, plym(n));
    lagg(`klocka/${n}`, klocka(n));
    lagg(`ryggspiror/${n}`, ryggspiror(n));
    lagg(`kista/${n}`, kista(n));
  }
  return bilder;
}
