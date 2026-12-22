import type { Lat } from './musik.ts';

export const RATE = 24000;
const NOTER = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midi(namn: string): number {
  const match = /^([A-G]#?)(\d)$/.exec(namn);
  if (!match) throw new Error(`Okänd ton ${namn}`);
  return NOTER.indexOf(match[1] ?? '') + (Number(match[2]) + 1) * 12;
}

const frekvens = (nr: number): number => 440 * 2 ** ((nr - 69) / 12);

export type Vag = 'puls' | 'triangel' | 'brus';

export interface Ton {
  start: number;
  langd: number;
  fran: number;
  /** Frekvensen glider hit. Samma som `fran` om inget anges. */
  till?: number;
  vag: Vag;
  /** Hur stor del av varje svängning som är hög, för pulsvågor. */
  bredd?: number;
  styrka: number;
  /** Tid för att klinga av. Annars hålls tonen till slutet. */
  avklang?: number;
  vibrato?: number;
}

/** Lägger till en ton i ljudet. Ljud som går förbi slutet fortsätter från början. */
export function spela(ut: Float32Array, ton: Ton, runt = false): void {
  const { start, langd, fran, till = fran, vag, bredd = 0.5, styrka, avklang, vibrato = 0 } = ton;
  const antal = Math.floor(langd * RATE);
  const forst = Math.floor(start * RATE);
  let fas = 0;
  let register = 0x4000;
  let brus = 1;
  for (let i = 0; i < antal; i++) {
    const t = i / RATE;
    const del = i / antal;
    const svaj = 1 + vibrato * Math.sin(t * 36) * Math.min(1, t * 4);
    const f = fran * (till / fran) ** del * svaj;
    fas += f / RATE;
    if (fas >= 1) {
      fas -= Math.floor(fas);
      if (vag === 'brus') {
        const bit = (register ^ (register >> 1)) & 1;
        register = (register >> 1) | (bit << 14);
        brus = register & 1 ? 1 : -1;
      }
    }
    let varde = brus;
    if (vag === 'puls') varde = fas < bredd ? 1 : -1;
    if (vag === 'triangel') varde = Math.round((Math.abs(fas - 0.5) * 4 - 1) * 8) / 8;
    const in_ = Math.min(1, t / 0.004);
    const slut = Math.min(1, (langd - t) / 0.012);
    const kurva = avklang ? Math.exp(-t / avklang) : 1 - 0.35 * del;
    let plats = forst + i;
    if (plats >= ut.length) {
      if (!runt) return;
      plats %= ut.length;
    }
    ut[plats] = (ut[plats] ?? 0) + varde * styrka * in_ * slut * kurva;
  }
}

/** Ackordets toner som halvtoner från grundtonen. */
function ackord(namn: string): { grund: number; toner: number[] } {
  const moll = namn.endsWith('m');
  return { grund: midi(`${moll ? namn.slice(0, -1) : namn}3`), toner: [0, moll ? 3 : 4, 7, 12] };
}

/** Närmaste ackordton en bit under melodin, så att stämman alltid passar. */
function stamton(melodi: number, namn: string): number {
  const { grund, toner } = ackord(namn);
  const klasser = new Set(toner.map((ton) => (grund + ton) % 12));
  for (let nr = melodi - 3; nr > melodi - 12; nr--) if (klasser.has(nr % 12)) return nr;
  return melodi - 12;
}

function trummor(
  ut: Float32Array,
  typ: Lat['trummor'],
  t0: number,
  atton: number,
  takt: number,
): void {
  const bas = (t: number, styrka = 0.34): void =>
    spela(
      ut,
      { start: t, langd: 0.12, fran: 150, till: 45, vag: 'triangel', styrka, avklang: 0.07 },
      true,
    );
  const virvel = (t: number, styrka = 0.13): void =>
    spela(ut, { start: t, langd: 0.13, fran: 7000, vag: 'brus', styrka, avklang: 0.045 }, true);
  const hatt = (t: number, styrka = 0.045): void =>
    spela(ut, { start: t, langd: 0.04, fran: 20000, vag: 'brus', styrka, avklang: 0.012 }, true);
  for (let i = 0; i < takt; i++) {
    const t = t0 + i * atton;
    if (typ === 'lugn') {
      if (i === 0) bas(t, 0.22);
      if (i === 2 || i === 4) hatt(t);
    } else if (typ === 'vals') {
      if (i === 0) bas(t, 0.28);
      if (i === 2 || i === 4) virvel(t, 0.05);
    } else if (typ === 'dimma') {
      if (i === 0) bas(t, 0.3);
      if (i === 3) bas(t, 0.18);
      if (i === 2 || i === 5) hatt(t, 0.05);
      if (i === 3) virvel(t, 0.04);
    } else if (typ === 'marsch') {
      if (i === 0 || i === 3 || i === 4) bas(t);
      if (i === 2 || i === 6) virvel(t);
      hatt(t);
    } else {
      if (i % 2 === 0 || i === 7) bas(t);
      if (i === 2 || i === 6) virvel(t, 0.15);
      hatt(t);
      hatt(t + atton / 2, 0.03);
    }
  }
}

/** Gör en låt som går att repetera utan skarv. */
export function framfor(lat: Lat): Float32Array {
  const atton = 60 / lat.tempo / 2;
  const takter = lat.form.reduce(
    (summa, { del }) => summa + (lat.delar[del]?.ackord.split(' ').length ?? 0),
    0,
  );
  const ut = new Float32Array(Math.round(takter * lat.takt * atton * RATE));
  let takt0 = 0;
  for (const { del, stamma } of lat.form) {
    const { melodi, ackord: foljd } = lat.delar[del] ?? { melodi: '', ackord: '' };
    const namn = foljd.split(' ');
    melodi.split('|').forEach((takt, i) => {
      const t0 = (takt0 + i) * lat.takt * atton;
      const har = namn[i] ?? 'C';
      let plats = 0;
      for (const not of takt.trim().split(/\s+/)) {
        const [ton = '-', langd = '1'] = not.split(':');
        const start = t0 + plats * atton;
        const tid = Number(langd) * atton;
        plats += Number(langd);
        if (ton === '-') continue;
        const nr = midi(ton);
        const bas = {
          start,
          langd: tid * 0.94,
          vag: 'puls',
          vibrato: tid > 0.4 ? 0.006 : 0,
        } as const;
        spela(ut, { ...bas, fran: frekvens(nr), bredd: lat.klang.melodi, styrka: 0.15 }, true);
        // Ett svagt eko ger lite rymd.
        spela(
          ut,
          {
            ...bas,
            start: start + atton * 1.5,
            fran: frekvens(nr),
            bredd: lat.klang.melodi,
            styrka: 0.035,
          },
          true,
        );
        if (stamma) {
          const under = frekvens(stamton(nr, har));
          spela(ut, { ...bas, fran: under, bredd: lat.klang.stamma, styrka: 0.075 }, true);
        }
      }
      if (plats !== lat.takt) throw new Error(`${lat.namn} ${del}: takt ${i + 1} har fel längd`);
      const { grund, toner } = ackord(har);
      for (let a = 0; a < lat.takt; a++) {
        const start = t0 + a * atton;
        const lugn = lat.trummor === 'lugn' || lat.trummor === 'vals';
        if (!lugn || a % 2 === 0) {
          const nr = grund - 12 + (lugn ? (a === 0 ? 0 : 7) : a % 2 ? 12 : a === 4 ? 7 : 0);
          spela(
            ut,
            {
              start,
              langd: atton * (lugn ? 1.7 : 0.85),
              fran: frekvens(nr),
              vag: 'triangel',
              styrka: 0.26,
            },
            true,
          );
        }
        for (let s = 0; s < 2; s++) {
          const nr = grund + 12 + (toner[(a * 2 + s) % 4] ?? 0);
          spela(
            ut,
            {
              start: start + (s * atton) / 2,
              langd: atton * 0.45,
              fran: frekvens(nr),
              vag: 'puls',
              bredd: 0.125,
              styrka: 0.032,
              avklang: 0.1,
            },
            true,
          );
        }
      }
      trummor(ut, lat.trummor, t0, atton, lat.takt);
    });
    takt0 += namn.length;
  }
  return ut;
}
