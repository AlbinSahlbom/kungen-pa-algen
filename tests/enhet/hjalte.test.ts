import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UPGRADE_IDS, noUpgrades } from '../../src/config/upgrades';
import {
  HERO_FRAMES,
  HERO_SIZE,
  PORTRAIT_SIZE,
  heroLayers,
  portraitLayers,
  type Lager,
} from '../../src/scenes/hjalte/lager';
import { hjalte } from '../../tools/hjalte';
import { portratt } from '../../tools/portratt';
import { Bild } from '../../tools/png';

const bilder = new Map([...hjalte(), ...portratt()]);
const atlas = JSON.parse(readFileSync('src/assets/genererat/grund.json', 'utf8')) as {
  frames: Record<string, unknown>;
};
const levelsWith = (id: string, level: number) => ({ ...noUpgrades(), [id]: level });

/** Bilden som spelaren faktiskt ser när alla lager är hoplagda. */
function flat(layers: Lager[], { w, h }: { w: number; h: number }): string {
  const result = new Bild(w, h);
  for (const { bild, dx, dy } of layers) {
    const layer = bilder.get(bild);
    if (!layer) throw new Error(`Lagret ${bild} saknas.`);
    result.paste(layer, dx, dy);
  }
  return Buffer.from(result.data).toString('base64');
}

describe('kungen och älgen', () => {
  it('har alla lager i atlasen', () => {
    for (let level = 0; level <= 5; level++) {
      const levels = Object.fromEntries(UPGRADE_IDS.map((id) => [id, level])) as ReturnType<
        typeof noUpgrades
      >;
      const layers = [
        ...HERO_FRAMES.flatMap((frame) => heroLayers(levels, frame)),
        ...portraitLayers(levels, 0),
      ];
      for (const { bild } of layers) expect(atlas.frames).toHaveProperty([bild]);
    }
  });

  it.each(UPGRADE_IDS)('%s syns på varje nivå, i spelet och i stallet', (id) => {
    const levels = [0, 1, 2, 3, 4, 5].map((level) => levelsWith(id, level));
    const inGame = levels.map((value) => flat(heroLayers(value, 'rid0-arm0'), HERO_SIZE));
    const inStable = levels.map((value) => flat(portraitLayers(value, 0), PORTRAIT_SIZE));
    expect(new Set(inGame).size).toBe(6);
    expect(new Set(inStable).size).toBe(6);
  });
});
