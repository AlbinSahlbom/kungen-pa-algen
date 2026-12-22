import type Phaser from 'phaser';
import { ASSET_GROUPS } from '../assets/manifest';

/** Varje grupp har ett ark med samma namn som gruppen. */
const ATLASES = Object.keys(ASSET_GROUPS);
const found = new Map<string, string>();

/** Vilket ark en bild ligger i. */
function atlasOf(scene: Phaser.Scene, name: string): string {
  const known = found.get(name);
  if (known) return known;
  const atlas = ATLASES.find(
    (key) => scene.textures.exists(key) && scene.textures.get(key).has(name),
  );
  if (!atlas) throw new Error(`Bilden ${name} saknas.`);
  found.set(name, atlas);
  return atlas;
}

/** Byter bild på ett objekt. Namnet är detsamma som i verktygen som ritar grafiken. */
export function show(image: Phaser.GameObjects.Image, name: string): Phaser.GameObjects.Image {
  if (image.frame.name === name) return image;
  // Tillfällig grafik ligger som egna texturer tills den riktiga är klar.
  if (image.scene.textures.exists(name)) return image.setTexture(name);
  return image.setTexture(atlasOf(image.scene, name), name);
}

export function addSprite(
  scene: Phaser.Scene,
  x: number,
  y: number,
  name: string,
): Phaser.GameObjects.Image {
  return show(scene.add.image(x, y, '__DEFAULT'), name);
}
