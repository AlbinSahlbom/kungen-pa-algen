import type { Farg, Skala } from './farger.ts';
import { SKALA } from './farger.ts';
import { gran, mjuktBrus, skuggor } from './granskogen.ts';
import type { Bild } from './png.ts';
import { brus, Duk } from './rita.ts';

const TAU = Math.PI * 2;
const SNO: Skala = ['O', 'N', 'M', 'w'];
const ISKROPP: Skala = ['P', 'O', 'z', 'M'];
const FJALL: Skala = ['q', 'Q', 'z', 'M'];

/** Blank is med snödrev, gamla sprickor och bubblor under ytan. */
function mark(): Duk {
  const w = 240;
  const h = 320;
  const d = new Duk(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ton = mjuktBrus(x, y, 40, h, 201) * 0.65 + mjuktBrus(x, y, 16, h, 202) * 0.35;
      const sno = mjuktBrus(x * 0.7, y, 32, h, 203) * 0.7 + mjuktBrus(x, y, 8, h, 204) * 0.3;
      let farg: Farg = ton > 0.56 ? 'O' : 'Q';
      if (ton > 0.5 && ton <= 0.56 && (x + y) % 2 === 0) farg = 'O';
      if (ton < 0.34) farg = (x + y) % 2 === 0 ? 'P' : 'Q';
      if (sno > 0.7) farg = 'N';
      else if (sno > 0.665 && (x + y) % 2 === 0) farg = 'N';
      d.punkt(x, y, farg);
    }
  }
  const rulla = (x: number, y: number, farg: Farg): void => {
    d.punkt(x, ((Math.round(y) % h) + h) % h, farg);
  };
  // Tunna sprickor som svänger och delar sig
  for (let i = 0; i < 9; i++) {
    let x = 30 + brus(i, 1, 205) * 180;
    let y = brus(i, 2, 205) * h;
    let v = brus(i, 3, 205) * TAU;
    for (let k = 0; k < 34; k++) {
      if (k % 7 === 0) v += (brus(i, k, 206) - 0.5) * 1.5;
      x += Math.cos(v);
      y += Math.sin(v);
      rulla(x, y, 'z');
      if (k % 13 === 12) {
        for (let g = 1; g < 7; g++) rulla(x + Math.cos(v + 1) * g, y + Math.sin(v + 1) * g, 'z');
      }
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = 28 + brus(i, 1, 207) * 184;
    const y = brus(i, 2, 207) * h;
    rulla(x, y, 'M');
    if (i % 3 === 0) {
      rulla(x + 1, y, 'z');
      rulla(x, y + 1, 'z');
    }
  }
  return d;
}

/** Lägger snö på allt i bilden som är öppet uppåt. */
function snoa(bild: Duk, fro: number): Duk {
  const kopia = new Duk(bild.w, bild.h);
  kopia.klistra(bild);
  for (let y = 1; y < bild.h; y++) {
    for (let x = 0; x < bild.w; x++) {
      if (!bild.filled(x, y)) continue;
      const djup = [1, 2, 3, 4].find((steg) => !bild.filled(x, y - steg));
      if (djup && djup > 1 && brus(x, y, fro) > djup * 0.16)
        kopia.punkt(x, y, djup < 4 ? 'w' : 'N');
      else if (!djup && mjuktBrus(x, y, 5, bild.h, fro) > 0.62) kopia.punkt(x, y, 'M');
    }
  }
  return kopia;
}

function kant(): Duk {
  const w = 240;
  const h = 400;
  const d = new Duk(w, h);
  for (const sida of [0, 1]) {
    for (let y = 0; y < h; y++) {
      const bredd =
        19 + Math.sin((y / h) * TAU * 3 + sida * 2.4) * 4 + Math.sin((y / h) * TAU * 8 + sida) * 2;
      for (let x = 0; x < bredd + 3; x++) {
        const px = sida ? w - 1 - x : x;
        const n = mjuktBrus(px, y, 10, h, 208 + sida);
        if (x > bredd) d.punkt(px, y, 'P');
        else if (x > bredd - 3) d.punkt(px, y, sida ? 'N' : 'O');
        else d.punkt(px, y, n > 0.66 ? 'N' : n > 0.38 ? 'M' : 'w');
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    const vanster = i % 2 === 0;
    const b = 24 + Math.floor(brus(i, 1, 210) * 10);
    const bild = snoa(gran(b, Math.round(b * 1.5), i + 80), i);
    const ut = brus(i, 2, 210) * 8;
    const x = vanster ? -b * 0.55 - ut + 6 : w - b * 0.5 + ut - 6;
    for (const dy of [-h, 0, h]) d.klistra(bild, Math.round(x), Math.round((i / 14) * h + dy));
  }
  return d;
}

/** Sprickor som växer och till sist en öppen vak. */
function vak(halvB: number, halvH: number, ruta: 'spricka0' | 'spricka1' | 'oppen'): Duk {
  const cx = halvB + 4;
  const cy = halvH + 4;
  const d = new Duk(halvB * 2 + 9, halvH * 2 + 9);
  if (ruta !== 'oppen') {
    const stor = ruta === 'spricka1';
    if (stor) d.oval(cx, cy, halvB * 0.8, halvH * 0.8, ['P', 'P', 'Q', 'Q']);
    for (let i = 0; i < 9; i++) {
      const v = (i / 9) * TAU + brus(i, halvB, 211) * 0.5;
      const langd = (stor ? 1 : 0.68) * (0.75 + brus(i, 3, 211) * 0.25);
      const knyck = v + (brus(i, 4, 211) - 0.5) * 0.7;
      const mx = cx + Math.cos(knyck) * halvB * langd * 0.5;
      const my = cy + Math.sin(knyck) * halvH * langd * 0.5;
      const sx = cx + Math.cos(v) * halvB * langd;
      const sy = cy + Math.sin(v) * halvH * langd;
      d.streck(cx, cy + 1, mx, my + 1, 'w').streck(mx, my + 1, sx, sy + 1, 'w');
      d.streck(cx, cy, mx, my, 'E', stor ? 2 : 1).streck(mx, my, sx, sy, 'E');
    }
    return d;
  }
  // Ojämn iskant runt svart vatten
  for (let y = 0; y < d.h; y++) {
    for (let x = 0; x < d.w; x++) {
      const nx = (x - cx) / halvB;
      const ny = (y - cy) / halvH;
      const v = Math.atan2(ny, nx);
      const flik = 1 + Math.sin(v * 7 + halvB) * 0.05 + Math.sin(v * 11) * 0.04;
      const r = Math.hypot(nx, ny) / flik;
      if (r > 1.14) continue;
      if (r > 1) d.punkt(x, y, ny > 0 ? 'w' : 'M');
      else if (r > 0.86) d.punkt(x, y, ny < 0 ? 'P' : 'E');
      else d.punkt(x, y, brus(x >> 2, y, 212) > 0.86 ? 'E' : 'n');
    }
  }
  d.oval(cx + halvB * 0.35, cy + halvH * 0.2, halvB * 0.18, halvH * 0.2, ['O', 'N', 'M', 'w']);
  d.oval(cx - halvB * 0.4, cy - halvH * 0.1, halvB * 0.12, halvH * 0.16, ['O', 'N', 'M', 'w']);
  return d;
}

/** Istrollet: litet, brett och täckt av frost, med istappar i håret. */
function istroll(ruta: string): Duk {
  const d = new Duk(44, 48).origo(7, 7);
  const mx = 14.5;
  if (ruta === 'anfall') {
    // Glider på magen med huvudet och nävarna först.
    d.streck(8, 6, 5, -1, 'P', 5).streck(21, 6, 24, -1, 'P', 5);
    d.oval(4, -2, 3.5, 3, ISKROPP).oval(25, -2, 3.5, 3, ISKROPP);
    d.oval(mx, 11, 10.5, 12, ISKROPP);
    for (let i = 0; i < 7; i++)
      d.streck(7 + i * 2.5, 4 + (i % 2) * 5, 7 + i * 2.5, 8 + (i % 2) * 5, 'w');
    d.streck(5, 16, 2, 29, 'O', 5).streck(24, 16, 27, 29, 'O', 5);
    d.oval(2, 30, 3.8, 3.4, ISKROPP).oval(27, 30, 3.8, 3.4, ISKROPP);
    d.oval(mx, 23, 8.5, 7.5, ISKROPP);
  } else {
    const steg = ruta === 'ga0' ? 2 : ruta === 'ga2' ? -2 : 0;
    d.oval(9, 29 + steg, 4, 4, ISKROPP).oval(20, 29 - steg, 4, 4, ISKROPP);
    d.oval(mx, 19, 11.5, 10.5, ISKROPP).oval(mx, 22, 6.5, 6.5, SNO);
    const [hander, armbage] = ruta === 'varnar' ? [-3, 6] : [25 + steg, 20];
    d.streck(5, 15, 1, armbage, 'O', 5).streck(1, armbage, 0, hander, 'O', 5);
    d.streck(24, 15, 28, armbage, 'O', 5).streck(
      28,
      armbage,
      29,
      ruta === 'varnar' ? -3 : 25 - steg,
      'O',
      5,
    );
    d.oval(0, hander, 3.6, 3.6, ISKROPP);
    d.oval(29, ruta === 'varnar' ? -3 : 25 - steg, 3.6, 3.6, ISKROPP);
  }
  const hy = ruta === 'anfall' ? 22 : 9;
  if (ruta !== 'anfall') d.oval(mx, hy, 9, 7.5, ISKROPP);
  // Istappar i håret
  for (let i = -2; i <= 2; i++) {
    const topp = hy - 15 + Math.abs(i) * 2.5;
    d.yta(
      [
        [mx + i * 4 - 2.5, hy - 4],
        [mx + i * 4.8, topp],
        [mx + i * 4 + 2.5, hy - 4],
      ],
      SNO,
    );
  }
  const oga: Farg = ruta === 'varnar' || ruta === 'anfall' ? 's' : 'y';
  d.ruta(mx - 6.5, hy - 2, 4, 3, oga).ruta(mx + 3.5, hy - 2, 4, 3, oga);
  d.ruta(mx - 4.5, hy - 1, 2, 2, 'k').ruta(mx + 3.5, hy - 1, 2, 2, 'k');
  d.streck(mx - 7, hy - 5, mx - 2, hy - 3, 'E', 2).streck(mx + 7, hy - 5, mx + 2, hy - 3, 'E', 2);
  d.oval(mx, hy + 1.5, 2.8, 2.6, ['j', 'Q', 'z', 'M']);
  d.ruta(mx - 5, hy + 5, 11, 2, 'E')
    .punkt(mx - 3, hy + 5, 'w')
    .punkt(mx + 1, hy + 5, 'w');
  d.punkt(mx + 4, hy + 5, 'w');
  return d.kontur();
}

/** Den arga svanen sedd uppifrån, med näbben nedåt. */
function svan(ruta: string): Duk {
  const d = new Duk(60, 50).origo(10, 5);
  const mx = 19.5;
  const slag: Record<string, readonly [ut: number, ned: number]> = {
    ga0: [21, -5],
    ga1: [23, 2],
    ga2: [21, 9],
    ga3: [23, 3],
    varnar: [20, -9],
    anfall: [13, -13],
  };
  const [ut, ned] = slag[ruta] ?? [21, 0];
  for (const t of [-1, 1]) {
    d.yta(
      [
        [mx + t * 3, 9],
        [mx + t * ut * 0.65, 6 + ned * 0.5],
        [mx + t * ut, 11 + ned],
        [mx + t * (ut - 3), 15 + ned],
        [mx + t * ut * 0.6, 17 + ned * 0.4],
        [mx + t * 4, 20],
      ],
      t < 0 ? ['p', 'p', 'w', 'w'] : ['o', 'p', 'p', 'w'],
    );
    for (const del of [0.45, 0.65, 0.85]) {
      const x = mx + t * ut * del;
      d.streck(x, 9 + ned * del, x - t, 15 + ned * del * 0.9, 'o');
    }
  }
  d.yta(
    [
      [mx - 5, 6],
      [mx, -1],
      [mx + 5, 6],
    ],
    SKALA.vitt,
  );
  d.oval(mx, 13, 6.5, 9.5, SKALA.vitt);
  // Halsen: krökt i luften, rak när den anfaller
  const rak = ruta === 'anfall';
  const hy = rak ? 36 : ruta === 'varnar' ? 27 : 30;
  const bojd = rak ? 0 : ruta === 'varnar' ? 3.5 : 2;
  for (let y = 18; y <= hy; y++) {
    const x = mx + Math.sin(((y - 18) / (hy - 18)) * Math.PI) * bojd;
    d.streck(x - 1.5, y, x + 1.5, y, 'w').punkt(x + 2, y, 'p');
  }
  d.oval(mx, hy, 3.6, 3.4, SKALA.vitt);
  d.yta(
    [
      [mx - 2.5, hy + 2],
      [mx + 2.5, hy + 2],
      [mx, hy + 8],
    ],
    ['g', 'G', 'y', 'y'],
  );
  // Svart mask och röda ögon
  d.ruta(mx - 2.5, hy + 1, 6, 2, 'k')
    .punkt(mx - 1.5, hy, 'k')
    .punkt(mx + 2.5, hy, 'k');
  d.ruta(mx - 2.5, hy - 1, 2, 1, 's').ruta(mx + 1.5, hy - 1, 2, 1, 's');
  return d.kontur();
}

export const DRAKRUTOR = ['sta0', 'sta1', 'blaser', 'ryter', 'spottar'] as const;

/** Isdraken svävar över sjön med utbredda vingar. */
function isdrake(ruta: (typeof DRAKRUTOR)[number]): Duk {
  const d = new Duk(120, 96).origo(16, 12);
  const mx = 43.5;
  const upp = ruta === 'sta1' ? 7 : ruta === 'ryter' ? -9 : 0;
  // Svansen
  for (let i = 0; i < 26; i++) {
    const x = mx + Math.sin(i / 6 + (upp > 0 ? 0.5 : 0)) * 7;
    d.oval(x, 24 - i * 1.1, 4.6 - i * 0.13, 3.4 - i * 0.08, FJALL);
  }
  for (const t of [-1, 1]) {
    const ledX = mx + t * 24;
    const ledY = 5 + upp;
    const spetsar = [
      [mx + t * 52, 20 + upp * 1.6],
      [mx + t * 42, 38 + upp],
      [mx + t * 28, 46 + upp * 0.6],
    ] as const;
    // Vinghuden med veck mellan fingrarna
    d.yta(
      [
        [mx + t * 6, 22],
        [ledX, ledY],
        spetsar[0],
        [mx + t * 43, 29 + upp * 1.2],
        spetsar[1],
        [mx + t * 32, 37 + upp * 0.8],
        spetsar[2],
        [mx + t * 18, 38],
        [mx + t * 8, 42],
      ],
      t < 0 ? ['j', 'J', 'J', 'z'] : ['j', 'j', 'J', 'J'],
    );
    for (const [x, y] of spetsar) d.streck(ledX, ledY, x, y, 'P', 2).streck(ledX, ledY, x, y, 'z');
    d.streck(mx + t * 8, 23, ledX, ledY, 'Q', 5).streck(mx + t * 8, 22, ledX, ledY - 1, 'z', 2);
    d.yta(
      [
        [ledX - 2, ledY],
        [ledX + t * 4, ledY - 10],
        [ledX + 3, ledY + 1],
      ],
      SNO,
    );
  }
  // Kropp och bröst
  d.oval(mx, 34, 13, 17, FJALL).oval(mx, 38, 7.5, 13, SNO);
  for (let i = 0; i < 6; i++) d.streck(mx - 6, 29 + i * 4, mx + 6, 29 + i * 4, 'O');
  for (const t of [-1, 1]) {
    d.oval(mx + t * 12, 50, 5, 5.5, FJALL);
    for (const k of [-3, 0, 3]) d.streck(mx + t * 12 + k, 55, mx + t * 12 + k, 58, 'w');
  }
  // Huvud. Det sänks när draken blåser eller spottar.
  const hy = ruta === 'blaser' ? 49 : ruta === 'spottar' ? 45 : ruta === 'ryter' ? 24 : 38;
  if (hy > 40) d.streck(mx, 34, mx, hy, 'Q', 13).streck(mx - 3, 34, mx - 3, hy, 'z', 3);
  for (const t of [-1, 1]) {
    d.yta(
      [
        [mx + t * 5, hy - 6],
        [mx + t * 20, hy - 20],
        [mx + t * 12, hy - 2],
      ],
      SNO,
    );
    d.yta(
      [
        [mx + t * 9, hy + 1],
        [mx + t * 19, hy - 3],
        [mx + t * 10, hy + 7],
      ],
      SNO,
    );
  }
  d.oval(mx, hy, 12, 10, FJALL);
  d.yta(
    [
      [mx - 9, hy + 2],
      [mx + 9, hy + 2],
      [mx + 6, hy + 17],
      [mx - 6, hy + 17],
    ],
    FJALL,
  );
  for (const k of [-4, 0, 4]) {
    d.yta(
      [
        [mx + k - 2, hy - 7],
        [mx + k, hy - 15 + Math.abs(k)],
        [mx + k + 2, hy - 7],
      ],
      SNO,
    );
  }
  d.ruta(mx - 9.5, hy - 1, 6, 4, 'Y').ruta(mx + 4.5, hy - 1, 6, 4, 'Y');
  d.ruta(mx - 6.5, hy - 1, 2, 4, 'k').ruta(mx + 5.5, hy - 1, 2, 4, 'k');
  d.streck(mx - 11, hy - 4, mx - 3, hy - 1, 'n', 2).streck(mx + 11, hy - 4, mx + 3, hy - 1, 'n', 2);
  d.punkt(mx - 3, hy + 11, 'n').punkt(mx + 3, hy + 11, 'n');
  if (ruta === 'sta0' || ruta === 'sta1') {
    d.streck(mx - 6, hy + 15, mx + 6, hy + 15, 'n');
    d.punkt(mx - 5, hy + 16, 'w').punkt(mx + 5, hy + 16, 'w');
  } else {
    d.oval(mx, hy + 18, 7.5, 6, ['r', 'r', 'R', 'R']);
    for (const k of [-5, -2, 2, 5]) {
      d.yta(
        [
          [mx + k - 1, hy + 13],
          [mx + k + 1, hy + 13],
          [mx + k, hy + 17],
        ],
        'w',
      );
    }
    if (ruta !== 'ryter') d.oval(mx, hy + 19, 4, 4, ['z', 'M', 'w', 'w']);
  }
  return d.kontur('n');
}

/** Froststrålen, från drakens mun och ner över hela skärmen. */
function strale(ruta: number): Duk {
  const w = 38;
  const h = 330;
  const d = new Duk(w, h);
  for (let y = 0; y < h; y++) {
    const oppnar = Math.min(1, 0.35 + y / 40);
    const vag = Math.sin(y / 7 + ruta * 2.4) * 1.6 + Math.sin(y / 3.1 + ruta * 4) * 0.8;
    const halv = (13 + vag) * oppnar;
    for (let x = 0; x < w; x++) {
      const nx = Math.abs(x - 18.5) / halv;
      if (nx > 1.25) continue;
      const n = brus(x, (y + ruta * 5) >> 1, 213);
      if (nx > 1) {
        if (n > 0.72) d.punkt(x, y, 'M');
      } else if (nx > 0.86) d.punkt(x, y, 'P');
      else if (nx > 0.62) d.punkt(x, y, n > 0.7 ? 'M' : 'z');
      else if (nx > 0.35) d.punkt(x, y, n > 0.75 ? 'z' : 'M');
      else d.punkt(x, y, 'w');
    }
  }
  return d;
}

function isblock(): Duk {
  const d = new Duk(38, 34).origo(4, 3);
  d.yta(
    [
      [1, 10],
      [8, 1],
      [21, 0],
      [28, 9],
      [27, 22],
      [15, 26],
      [2, 22],
    ],
    ISKROPP,
  );
  d.yta(
    [
      [2, 10],
      [8, 2],
      [20, 1],
      [26, 9],
      [14, 12],
    ],
    SNO,
  );
  d.streck(14, 13, 15, 25, 'P').streck(5, 14, 9, 20, 'w').streck(20, 13, 23, 18, 'z');
  return d.kontur('n');
}

function frusenStock(): Duk {
  const d = new Duk(66, 28).origo(4, 5);
  for (let x = 0; x < 56; x++) {
    for (let k = 0; k < 14; k++) {
      const rand = brus(x >> 2, k, 214) > 0.72;
      d.punkt(x, k, k < 2 ? 'd' : k > 11 ? 'a' : rand ? 'b' : 'c');
    }
    const sno = 4 + Math.round(Math.sin(x / 5) * 1.5 + brus(x >> 2, 1, 215) * 2);
    for (let k = -2; k < sno; k++) d.punkt(x, k, k < sno - 2 ? 'w' : 'N');
    if (x % 9 === 4) d.streck(x, 13, x, 16 + (x % 4), 'M').punkt(x + 1, 14, 'z');
  }
  d.oval(1, 7, 3, 6.5, ['d', 'e', 'f', 'F']).oval(55, 7, 3, 6.5, ['d', 'e', 'f', 'F']);
  return d.kontur('n');
}

/** Lila kärna och mörk kant, så att skärvorna syns mot isen. */
function isskarva(): Duk {
  const d = new Duk(13, 19).yta(
    [
      [6, 1],
      [10, 9],
      [6, 17],
      [2, 9],
    ],
    ['j', 'J', 'J', 'w'],
  );
  return d.streck(6, 5, 6, 12, 'w', 2).kontur('k');
}

function istapp(): Duk {
  return new Duk(17, 27)
    .yta(
      [
        [2, 2],
        [14, 2],
        [11, 13],
        [8, 25],
        [5, 13],
      ],
      ['O', 'z', 'M', 'w'],
    )
    .streck(6, 4, 7, 14, 'w')
    .kontur('k');
}

/** Figurer, hinder och vakar på Frusna sjön. */
export function sjonFigurer(
  vakar: Record<string, { halfW: number; halfH: number }>,
): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  for (const ruta of ['ga0', 'ga1', 'ga2', 'ga3', 'varnar', 'anfall']) {
    bilder.set(`istroll/${ruta}`, istroll(ruta)).set(`svan/${ruta}`, svan(ruta));
  }
  for (const ruta of DRAKRUTOR) bilder.set(`isdrake/${ruta}`, isdrake(ruta));
  for (const [namn, { halfW, halfH }] of Object.entries(vakar)) {
    for (const ruta of ['spricka0', 'spricka1', 'oppen'] as const) {
      bilder.set(`vak/${namn}/${ruta}`, vak(halfW, halfH, ruta));
    }
  }
  for (const ruta of [0, 1]) bilder.set(`froststrale/${ruta}`, strale(ruta));
  bilder.set('isblock/0', isblock()).set('frusenstock/0', frusenStock());
  bilder.set('isskarva', isskarva()).set('istapp', istapp());
  return bilder;
}

export function sjonBakgrund(): Map<string, Bild> {
  return new Map<string, Bild>([
    ['mark', mark()],
    ['kant', kant()],
    ['krontak', skuggor('w', 160, 0.6)],
  ]);
}
