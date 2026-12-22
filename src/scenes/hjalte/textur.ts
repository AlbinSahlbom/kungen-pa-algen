import type Phaser from 'phaser';
import type { UpgradeLevels } from '../../config/upgrades';
import {
  HERO_FRAMES,
  HERO_SIZE,
  PORTRAIT_SIZE,
  heroLayers,
  portraitLayers,
  type Lager,
} from './lager';

const HERO_KEY = 'hjalte';
const SWIM_KEY = 'hjalte-simmar';
const PORTRAIT_KEY = 'portratt';
const COLUMNS = 6;

interface Frame {
  name: string;
  layers: Lager[];
}

/** Lägger ihop lagren till en färdig bild, så att spelet bara behöver rita en sak. */
function compose(
  scene: Phaser.Scene,
  key: string,
  size: { w: number; h: number },
  frames: Frame[],
): void {
  const { textures } = scene;
  if (textures.exists(key)) textures.remove(key);
  const rows = Math.ceil(frames.length / COLUMNS);
  const sheet = textures.createCanvas(
    key,
    size.w * Math.min(COLUMNS, frames.length),
    size.h * rows,
  );
  if (!sheet) throw new Error(`Kunde inte skapa bilden ${key}.`);
  frames.forEach(({ name, layers }, i) => {
    const left = (i % COLUMNS) * size.w;
    const top = Math.floor(i / COLUMNS) * size.h;
    for (const { bild, dx, dy } of layers) {
      const frame = textures.getFrame('grund', bild);
      if (!frame || frame.name !== bild) throw new Error(`Lagret ${bild} saknas.`);
      const image = frame.source.image as CanvasImageSource;
      const { cutX, cutY, cutWidth: w, cutHeight: h, x, y } = frame;
      sheet.context.drawImage(image, cutX, cutY, w, h, left + x + dx, top + y + dy, w, h);
    }
    sheet.add(name, 0, left, top, size.w, size.h);
  });
  sheet.refresh();
}

/** Skapar figuren som används i spelet, med spelarens uppgraderingar. */
export function composeHero(scene: Phaser.Scene, levels: UpgradeLevels, swimming = false): string {
  const key = swimming ? SWIM_KEY : HERO_KEY;
  const frames = HERO_FRAMES.map((name) => ({ name, layers: heroLayers(levels, name, swimming) }));
  compose(scene, key, HERO_SIZE, frames);
  return key;
}

/** Skapar den stora bilden från sidan. Rutorna heter `andas0` och `andas1`. */
export function composePortrait(scene: Phaser.Scene, levels: UpgradeLevels): string {
  const frames = ([0, 1] as const).map((breath) => ({
    name: `andas${breath}`,
    layers: portraitLayers(levels, breath),
  }));
  compose(scene, PORTRAIT_KEY, PORTRAIT_SIZE, frames);
  return PORTRAIT_KEY;
}
