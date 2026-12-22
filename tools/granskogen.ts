import type { Farg, Skala } from './farger.ts';
import { SKALA } from './farger.ts';
import type { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';

const TAU = Math.PI * 2;

/** Mjukt brus som går jämnt ut i höjdled, så att bakgrunden kan upprepas. */
export function mjuktBrus(x: number, y: number, ruta: number, hojd: number, seed: number): number {
  const rader = Math.round(hojd / ruta);
  const gx = Math.floor(x / ruta);
  const gy = Math.floor(y / ruta);
  const fx = x / ruta - gx;
  const fy = y / ruta - gy;
  const hornvarde = (i: number, j: number): number => brus(i, ((j % rader) + rader) % rader, seed);
  const jamn = (t: number): number => t * t * (3 - 2 * t);
  const topp = hornvarde(gx, gy) * (1 - jamn(fx)) + hornvarde(gx + 1, gy) * jamn(fx);
  const botten = hornvarde(gx, gy + 1) * (1 - jamn(fx)) + hornvarde(gx + 1, gy + 1) * jamn(fx);
  return topp * (1 - jamn(fy)) + botten * jamn(fy);
}

const TUVA = ['.x..x.', 'x.xx.x', '.vxxv.'];
const STEN = ['.opp.', 'oppom', 'mooml', '.lll.'];
const SVAMP = ['.ss.', 'swss', '.ww.', '.pp.'];
const BLOMMA = ['.w.', 'wyw', '.w.'];
const BLABAR = ['.vV.', 'vQVq', 'Vvqv', '.vv.'];

function mark(): Duk {
  const w = 240;
  const h = 320;
  const d = new Duk(w, h);
  const mitt = (y: number): number =>
    120 + Math.sin((y / h) * TAU) * 16 + Math.sin((y / h) * TAU * 2 + 1) * 8;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const kant = mjuktBrus(x, y, 16, h, 3) * 22;
      const avstand = Math.abs(x - mitt(y));
      const stig = avstand + kant < 58;
      const ton = mjuktBrus(x, y, 20, h, 1) * 0.7 + mjuktBrus(x, y, 8, h, 2) * 0.3;
      const prick = brus(x, y, 7);
      if (stig) {
        const mork = ton > 0.6 && prick < 0.6;
        d.punkt(x, y, prick > 0.985 ? 'c' : mork || prick < 0.02 ? 'a' : 'b');
      } else if (avstand + kant < 61) {
        d.punkt(x, y, prick > 0.5 ? 'u' : 'a');
      } else {
        const farg: Farg = ton > 0.6 ? 'v' : 'u';
        d.punkt(x, y, prick > 0.96 ? 'v' : prick < 0.03 ? 't' : farg);
      }
    }
  }
  // Småsaker. De läggs även in en gång till ovanför, så att skarven inte syns.
  const lagg = (rader: readonly string[], x: number, y: number): void => {
    for (const dy of [0, -h]) d.text(rader, Math.round(x), Math.round(y + dy));
  };
  for (let i = 0; i < 90; i++) {
    const x = 6 + brus(i, 1, 20) * 226;
    const y = brus(i, 2, 20) * h;
    const paStig = Math.abs(x - mitt(y)) < 52;
    const val = brus(i, 3, 20);
    if (paStig) {
      if (val < 0.16) lagg(['ccd', 'bcc', '.a.'], x, y);
      else if (val < 0.3) lagg(['.c.c', 'c.c.'], x, y);
    } else if (val < 0.6) lagg(TUVA, x, y);
    else if (val < 0.72) lagg(STEN, x, y);
    else if (val < 0.8) lagg(SVAMP, x, y);
    else if (val < 0.9) lagg(BLOMMA, x, y);
    else lagg(BLABAR, x, y);
  }
  return d;
}

/** En gran sedd snett uppifrån. */
export function gran(bredd: number, hojd: number, seed: number): Duk {
  const d = new Duk(bredd + 4, hojd + 4).origo(2, 2);
  const mitt = bredd / 2;
  d.ruta(Math.round(mitt) - 2, hojd - 6, 4, 6, 'a');
  const lager = 5;
  for (let i = 0; i < lager; i++) {
    const topp = (i / lager) * hojd * 0.78;
    const botten = topp + hojd * 0.36;
    // Nedre lager ritas först, så att de övre ligger ovanpå.
    const n = lager - 1 - i;
    const t = (n / lager) * hojd * 0.78;
    const b = t + (botten - topp);
    const halv = (bredd / 2) * (0.3 + (0.7 * (n + 1)) / lager);
    for (let y = Math.floor(t); y <= b; y++) {
      const del = (y - t) / (b - t);
      const v = halv * del;
      for (let x = Math.ceil(mitt - v); x <= mitt + v; x++) {
        const flik = (((x + seed * 3 + n * 2) % 5) + 5) % 5;
        if (y > b - 3 + (flik === 0 || flik === 4 ? -2 : flik === 2 ? 1 : 0)) continue;
        const sida = (x - mitt) / (v + 0.01);
        const ljus = 0.7 - sida * 0.35 - del * 0.4 + (brus(x, y, seed) - 0.5) * 0.22;
        const skala: Skala = SKALA.gran;
        const farg = skala[Math.min(3, Math.max(0, Math.floor(ljus * 4)))] ?? 'u';
        d.punkt(x, y, del > 0.88 ? 't' : farg);
      }
    }
  }
  return d.kontur('n');
}

function kant(): Duk {
  const w = 240;
  const h = 400;
  const d = new Duk(w, h);
  const trad: { x: number; y: number; bild: Duk }[] = [];
  for (let i = 0; i < 18; i++) {
    const vanster = i % 2 === 0;
    const bredd = 34 + Math.floor(brus(i, 1, 40) * 14);
    const bild = gran(bredd, Math.round(bredd * 1.55), i);
    const ut = brus(i, 2, 40) * 12;
    const x = vanster ? -bredd * 0.5 - ut + 7 : w - bredd * 0.5 + ut - 9;
    trad.push({ x: Math.round(x), y: Math.round((i / 18) * h + brus(i, 3, 40) * 10), bild });
  }
  // Träd längre ner på skärmen står framför dem ovanför.
  for (const dy of [-h, 0, h]) {
    for (const { x, y, bild } of trad) d.klistra(bild, x, y + dy);
  }
  return d;
}

/** Skuggor från trädkronor ovanför. Visas nästan genomskinligt i spelet. */
export function skuggor(farg: Farg, seed: number, troskel: number): Duk {
  const w = 240;
  const h = 480;
  const d = new Duk(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = mjuktBrus(x, y, 60, h, seed) * 0.75 + mjuktBrus(x, y, 12, h, seed + 1) * 0.25;
      if (n > troskel) d.punkt(x, y, farg);
    }
  }
  return d;
}

/** Kommer springande mot spelaren. */
function varg(ruta: string): Duk {
  const d = new Duk(26, 38).origo(1, 1);
  const steg: Record<string, readonly [number, number, number, number]> = {
    ga0: [5, 0, 0, 5],
    ga1: [3, 2, 2, 3],
    ga2: [0, 5, 5, 0],
    ga3: [2, 3, 3, 2],
    varnar: [1, 1, 3, 3],
    anfall: [7, 7, -3, -3],
  };
  const [a, b, c, e] = steg[ruta] ?? [2, 2, 2, 2];
  const hukar = ruta === 'varnar' ? -3 : 0;
  const ben = (x: number, y: number, langd: number): void => {
    d.streck(x, y, x, y + 4 + langd, 'l', 3).ruta(x - 1, y + 4 + langd, 3, 2, 'o');
  };
  ben(6, 6, c - 3);
  ben(17, 6, e - 3);
  // Svans
  d.yta(
    [
      [10, 6],
      [12, -1],
      [14, 6],
    ],
    ['l', 'm', 'o', 'p'],
  );
  d.oval(11.5, 11, 5, 8, SKALA.varg);
  d.streck(11, 5, 11, 16, 'l').streck(12, 5, 12, 16, 'l');
  d.oval(11.5, 17, 6.5, 6, SKALA.varg);
  ben(5, 19, a);
  ben(18, 19, b);
  // Huvud
  const y = 25 + hukar;
  d.yta(
    [
      [5, y - 2],
      [5, y - 8],
      [9, y - 4],
    ],
    ['l', 'm', 'm', 'o'],
  );
  d.yta(
    [
      [18, y - 2],
      [18, y - 8],
      [14, y - 4],
    ],
    ['l', 'm', 'm', 'o'],
  );
  d.punkt(6, y - 5, 'h').punkt(17, y - 5, 'h');
  d.oval(11.5, y, 6, 4.8, SKALA.varg);
  d.oval(11.5, y + 4.5, 3, 3.6, SKALA.vitt);
  d.ruta(10, y + 6, 4, 2, 'k');
  d.ruta(7, y - 1, 3, 2, 'Y')
    .ruta(14, y - 1, 3, 2, 'Y')
    .punkt(8, y, 'k')
    .punkt(15, y, 'k');
  d.punkt(7, y - 2, 'l').punkt(16, y - 2, 'l');
  if (ruta === 'varnar' || ruta === 'anfall') {
    d.ruta(8, y + 4, 8, 5, 'r')
      .ruta(8, y + 4, 8, 1, 'w')
      .ruta(9, y + 8, 6, 1, 'w');
    d.punkt(10, y + 5, 'w')
      .punkt(13, y + 5, 'w')
      .ruta(10, y + 2, 4, 2, 'k');
    d.ruta(7, y - 1, 3, 2, 'S').ruta(14, y - 1, 3, 2, 'S');
  }
  return d.kontur();
}

function rovare(ruta: string): Duk {
  const d = new Duk(32, 36).origo(4, 2);
  const fot: Record<string, readonly [number, number]> = {
    ga0: [2, 0],
    ga1: [1, 1],
    ga2: [0, 2],
    ga3: [1, 1],
  };
  const [v, h] = fot[ruta] ?? [1, 1];
  d.ruta(7, 24, 4, 3 + v, 'b').ruta(6, 26 + v, 5, 3, 'K');
  d.ruta(13, 24, 4, 3 + h, 'b').ruta(13, 26 + h, 5, 3, 'K');
  // Kappa och kropp
  d.yta(
    [
      [7, 13],
      [16, 13],
      [20, 25],
      [3, 25],
    ],
    SKALA.gront,
  );
  d.yta(
    [
      [8, 14],
      [15, 14],
      [16, 25],
      [7, 25],
    ],
    ['b', 'c', 'd', 'e'],
  );
  d.streck(8, 21, 15, 21, 'K', 2).ruta(11, 20, 2, 3, 'y');
  d.streck(8, 14, 15, 19, 'a', 1);
  // Armar
  if (ruta === 'varnar') {
    d.streck(17, 15, 22, 8, 'v', 4).ruta(21, 5, 3, 4, 'H');
    d.yta(
      [
        [22, 5],
        [21, -2],
        [24, 0],
        [24, 5],
      ],
      ['o', 'p', 'w', 'w'],
    );
    d.streck(5, 15, 2, 20, 'v', 4).ruta(1, 20, 3, 3, 'H');
  } else if (ruta === 'anfall') {
    d.streck(17, 15, 20, 22, 'v', 4).ruta(19, 23, 3, 4, 'H');
    d.streck(5, 15, 1, 12, 'v', 4).ruta(-1, 10, 3, 3, 'H');
  } else {
    d.streck(5, 15, 3, 21, 'v', 4).ruta(2, 21, 3, 3, 'H');
    d.streck(18, 15, 20, 21, 'v', 4).ruta(19, 21, 3, 3, 'H');
  }
  // Luva med spets, ögonmask och skäggstubb
  d.oval(11.5, 8.5, 7, 6.5, SKALA.gront);
  d.yta(
    [
      [8, 4],
      [11, -1],
      [18, -1],
      [15, 5],
    ],
    SKALA.gront,
  );
  d.oval(11.5, 10, 4.6, 4.4, SKALA.hud);
  d.ruta(7, 8, 10, 3, 'K').ruta(8, 9, 2, 1, 'w').ruta(13, 9, 2, 1, 'w');
  d.streck(9, 13, 14, 13, 'h').ruta(10, 12, 4, 1, 'r');
  return d.kontur();
}

function kniv(): Duk {
  return new Duk(7, 14)
    .text(
      ['..w..', '..wp.', '.wwp.', '.wpo.', '.wpo.', '.wpo.', '.yyG.', '..c..', '..c..', '..b..'],
      1,
      1,
    )
    .kontur();
}

function stock(ruta: number): Duk {
  const d = new Duk(64, 20).origo(2, 3);
  const h = 13;
  for (let y = 0; y < h; y++) {
    for (let x = 3; x < 57; x++) {
      const ljus = 1 - Math.abs(y - 3.5) / 9;
      const skala: Skala = ['a', 'b', 'c', 'd'];
      const bark = (y + ruta * 3) % 5 === 0 && brus(Math.floor(x / 5), y + ruta, 8) > 0.35;
      const farg = skala[Math.min(3, Math.max(0, Math.floor(ljus * 4)))] ?? 'c';
      d.punkt(x, y, bark ? 'a' : farg);
    }
  }
  // Mossa
  for (let x = 14; x < 50; x++) {
    if (brus(Math.floor(x / 4), ruta, 9) > 0.55) d.punkt(x, 0, 'x').punkt(x, 1, 'V');
  }
  d.ruta(38, -2, 3, 3, 'c').ruta(20, h - 1, 3, 3, 'b');
  for (const x of [3, 56]) {
    d.oval(x, 6, 3.4, 6.4, ['d', 'e', 'f', 'F']);
    d.oval(x, 6, 1.8, 3.8, ['c', 'd', 'e', 'e']).oval(x, 6, 0.6, 1.4, ['c', 'c', 'c', 'c']);
  }
  return d.kontur();
}

function stubbe(): Duk {
  const d = new Duk(26, 24).origo(2, 2);
  d.yta(
    [
      [1, 16],
      [4, 8],
      [17, 8],
      [20, 16],
      [21, 19],
      [14, 18],
      [10, 20],
      [6, 18],
      [0, 19],
    ],
    SKALA.lader,
  );
  d.oval(10.5, 7, 8.5, 6, ['d', 'e', 'f', 'F']);
  d.oval(10.5, 7, 5.5, 3.6, ['c', 'd', 'e', 'e']);
  d.oval(10.5, 7, 3.6, 2.2, ['d', 'e', 'f', 'f']);
  d.oval(10.5, 7, 1.2, 0.8, ['c', 'c', 'c', 'd']);
  d.streck(16, 7, 18, 6, 'c').ruta(3, 13, 3, 2, 'x').ruta(2, 14, 2, 2, 'V');
  return d.kontur();
}

export const RUTOR = ['ga0', 'ga1', 'ga2', 'ga3', 'varnar', 'anfall'] as const;

/** Figurer och hinder i Granskogen. */
export function granskogenFigurer(): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  for (const ruta of RUTOR) {
    bilder.set(`varg/${ruta}`, varg(ruta));
    bilder.set(`rovare/${ruta}`, rovare(ruta));
  }
  bilder.set('kniv', kniv());
  bilder.set('stock/0', stock(0)).set('stock/1', stock(1));
  bilder.set('stubbe/0', stubbe());
  return bilder;
}

export function granskogenBakgrund(): Map<string, Bild> {
  return new Map<string, Bild>([
    ['mark', mark()],
    ['kant', kant()],
    ['krontak', skuggor('n', 50, 0.6)],
  ]);
}
