import { writeFileSync } from 'node:fs';
import { Bild } from './png.ts';

interface Beskuren {
  bild: Bild;
  dx: number;
  dy: number;
}

/** Tar bort tomma kanter. Phaser lägger tillbaka dem när bilden visas. */
function beskar(hel: Bild): Beskuren {
  let [x1, y1, x2, y2] = [hel.w, hel.h, -1, -1];
  for (let y = 0; y < hel.h; y++) {
    for (let x = 0; x < hel.w; x++) {
      if (!hel.filled(x, y)) continue;
      x1 = Math.min(x1, x);
      y1 = Math.min(y1, y);
      x2 = Math.max(x2, x);
      y2 = Math.max(y2, y);
    }
  }
  if (x2 < 0) throw new Error('En bild i atlasen är tom.');
  const bild = new Bild(x2 - x1 + 1, y2 - y1 + 1);
  bild.paste(hel, -x1, -y1);
  return { bild, dx: x1, dy: y1 };
}

/** Packar bilder i ett ark och sparar bildens ark och Phasers beskrivning av det. */
export function sparaAtlas(sokvag: string, bilder: ReadonlyMap<string, Bild>, bredd = 512): void {
  const ordning = [...bilder]
    .map(([namn, hel]) => ({ namn, hel, ...beskar(hel) }))
    .sort((a, b) => b.bild.h - a.bild.h || b.bild.w - a.bild.w);
  const platser = new Map<string, Beskuren & { x: number; y: number; hel: Bild }>();
  let x = 1;
  let y = 1;
  let rad = 0;
  for (const { namn, hel, bild, dx, dy } of ordning) {
    if (x + bild.w + 1 > bredd) {
      x = 1;
      y += rad + 1;
      rad = 0;
    }
    platser.set(namn, { x, y, hel, bild, dx, dy });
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
      trimmed: true,
      spriteSourceSize: { x: plats.dx, y: plats.dy, w, h },
      sourceSize: { w: plats.hel.w, h: plats.hel.h },
    };
  }
  ark.save(`${sokvag}.png`);
  const meta = { image: `${sokvag.split('/').pop() ?? ''}.png`, scale: '1' };
  writeFileSync(`${sokvag}.json`, JSON.stringify({ frames, meta }));
}
