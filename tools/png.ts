import { writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

/** En enkel bild i RGBA som verktygen ritar på. */
export class Bild {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8Array;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 4);
  }

  set(x: number, y: number, color: string | null): void {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (px < 0 || py < 0 || px >= this.w || py >= this.h) return;
    const i = (py * this.w + px) * 4;
    if (color === null) {
      this.data.fill(0, i, i + 4);
      return;
    }
    const value = parseInt(color.slice(1), 16);
    this.data[i] = (value >> 16) & 255;
    this.data[i + 1] = (value >> 8) & 255;
    this.data[i + 2] = value & 255;
    this.data[i + 3] = 255;
  }

  filled(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
    return (this.data[(y * this.w + x) * 4 + 3] ?? 0) > 0;
  }

  /** Kopierar in en annan bild. Genomskinliga pixlar hoppas över. */
  paste(source: Bild, dx: number, dy: number): void {
    for (let y = 0; y < source.h; y++) {
      for (let x = 0; x < source.w; x++) {
        if (!source.filled(x, y)) continue;
        const tx = x + dx;
        const ty = y + dy;
        if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) continue;
        const from = (y * source.w + x) * 4;
        this.data.set(source.data.subarray(from, from + 4), (ty * this.w + tx) * 4);
      }
    }
  }

  save(path: string): void {
    const png = new PNG({ width: this.w, height: this.h });
    png.data.set(this.data);
    writeFileSync(path, PNG.sync.write(png, { deflateLevel: 9 }));
  }
}
