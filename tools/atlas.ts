import { writeFileSync } from 'node:fs';
import { Bild } from './png.ts';

/** Packar bilder i ett ark och sparar bildens ark och Phasers beskrivning av det. */
export function sparaAtlas(sokvag: string, bilder: ReadonlyMap<string, Bild>, bredd = 512): void {
  const ordning = [...bilder].sort(([, a], [, b]) => b.h - a.h || b.w - a.w);
  const platser = new Map<string, { x: number; y: number; bild: Bild }>();
  let x = 1;
  let y = 1;
  let rad = 0;
  for (const [namn, bild] of ordning) {
    if (x + bild.w + 1 > bredd) {
      x = 1;
      y += rad + 1;
      rad = 0;
    }
    platser.set(namn, { x, y, bild });
    x += bild.w + 1;
    rad = Math.max(rad, bild.h);
  }
  const ark = new Bild(bredd, y + rad + 1);
  const frames: Record<string, unknown> = {};
  for (const [namn, plats] of [...platser].sort(([a], [b]) => (a < b ? -1 : 1))) {
    ark.paste(plats.bild, plats.x, plats.y);
    const { w, h } = plats.bild;
    frames[namn] = {
      frame: { x: plats.x, y: plats.y, w, h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w, h },
      sourceSize: { w, h },
    };
  }
  ark.save(`${sokvag}.png`);
  const meta = { image: `${sokvag.split('/').pop() ?? ''}.png`, scale: '1' };
  writeFileSync(`${sokvag}.json`, JSON.stringify({ frames, meta }));
}
