import { PALETT, type Farg, type Skala } from './farger.ts';
import { Bild } from './png.ts';

type Punkt = readonly [number, number];

/** Deterministiskt brus mellan 0 och 1, så att samma skript alltid ger samma bild. */
export function brus(x: number, y: number, seed = 0): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** En bild med ritverktyg för pixelgrafik. Ljuset kommer alltid uppifrån vänster. */
export class Duk extends Bild {
  /** Flyttar allt som ritas, så att en figur kan få mer plats runt sig. */
  ox = 0;
  oy = 0;

  origo(x: number, y: number): this {
    this.ox = x;
    this.oy = y;
    return this;
  }

  punkt(x: number, y: number, farg: Farg): this {
    this.set(Math.round(x) + this.ox, Math.round(y) + this.oy, PALETT[farg]);
    return this;
  }

  ruta(x: number, y: number, w: number, h: number, farg: Farg): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.punkt(x + i, y + j, farg);
    return this;
  }

  /** En rund form med skuggning. */
  oval(cx: number, cy: number, rx: number, ry: number, skala: Skala): this {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.01);
        const ny = (y - cy) / (ry + 0.01);
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        const ljus = 0.62 - nx * 0.38 - ny * 0.38 - d * 0.12;
        this.punkt(x, y, ton(skala, ljus));
      }
    }
    return this;
  }

  /** En fylld månghörning i en färg eller skuggad uppifrån och ner. */
  yta(punkter: readonly Punkt[], farg: Farg | Skala): this {
    const ys = punkter.map(([, y]) => y);
    const top = Math.min(...ys);
    const bottom = Math.max(...ys);
    for (let y = Math.floor(top); y <= Math.ceil(bottom); y++) {
      const kors: number[] = [];
      punkter.forEach(([x1, y1], i) => {
        const [x2, y2] = punkter[(i + 1) % punkter.length] ?? [x1, y1];
        const mitt = y + 0.001;
        if (y1 <= mitt === y2 <= mitt) return;
        kors.push(x1 + ((mitt - y1) / (y2 - y1)) * (x2 - x1));
      });
      kors.sort((a, b) => a - b);
      for (let i = 0; i + 1 < kors.length; i += 2) {
        const fran = Math.round(kors[i] ?? 0);
        const till = Math.round(kors[i + 1] ?? 0);
        for (let x = fran; x <= till; x++) {
          if (typeof farg === 'string') {
            this.punkt(x, y, farg);
          } else {
            const sida = till > fran ? (x - fran) / (till - fran) : 0.5;
            const hojd = bottom > top ? (y - top) / (bottom - top) : 0.5;
            this.punkt(x, y, ton(farg, 0.95 - sida * 0.5 - hojd * 0.35));
          }
        }
      }
    }
    return this;
  }

  streck(x1: number, y1: number, x2: number, y2: number, farg: Farg, bredd = 1): this {
    const steg = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    const halv = (bredd - 1) / 2;
    for (let i = 0; i <= steg; i++) {
      const x = x1 + ((x2 - x1) * i) / steg;
      const y = y1 + ((y2 - y1) * i) / steg;
      for (let a = 0; a < bredd; a++) {
        for (let b = 0; b < bredd; b++) this.punkt(x - halv + a, y - halv + b, farg);
      }
    }
    return this;
  }

  /** Ritar en bild skriven som text, en bokstav per pixel. Punkt är genomskinligt. */
  text(rader: readonly string[], dx = 0, dy = 0, byt: Partial<Record<string, Farg>> = {}): this {
    rader.forEach((rad, y) =>
      [...rad].forEach((tecken, x) => {
        if (tecken === '.' || tecken === ' ') return;
        this.punkt(dx + x, dy + y, byt[tecken] ?? (tecken as Farg));
      }),
    );
    return this;
  }

  /** Lägger en kontur runt allt som är ritat. */
  kontur(farg: Farg = 'k'): this {
    const runt: Punkt[] = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.filled(x, y)) continue;
        const nara =
          this.filled(x - 1, y) ||
          this.filled(x + 1, y) ||
          this.filled(x, y - 1) ||
          this.filled(x, y + 1);
        if (nara) runt.push([x, y]);
      }
    }
    for (const [x, y] of runt) this.set(x, y, PALETT[farg]);
    return this;
  }

  /** Speglar vänstra halvan till den högra. */
  spegla(): this {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < Math.floor(this.w / 2); x++) {
        const fran = (y * this.w + x) * 4;
        const till = (y * this.w + (this.w - 1 - x)) * 4;
        this.data.copyWithin(till, fran, fran + 4);
      }
    }
    return this;
  }

  /** En spegelvänd kopia. */
  vand(): Duk {
    const kopia = new Duk(this.w, this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const fran = (y * this.w + x) * 4;
        const till = (y * this.w + (this.w - 1 - x)) * 4;
        kopia.data.set(this.data.subarray(fran, fran + 4), till);
      }
    }
    return kopia;
  }

  klistra(bild: Bild, dx = 0, dy = 0): this {
    this.paste(bild, dx, dy);
    return this;
  }
}

function ton(skala: Skala, ljus: number): Farg {
  const i = Math.min(skala.length - 1, Math.max(0, Math.floor(ljus * skala.length)));
  return skala[i] ?? 'k';
}
