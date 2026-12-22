import type Phaser from 'phaser';
import { SCROLL } from '../../config/balance';
import { DISPLAY } from '../../config/display';

interface Layer {
  factor: number;
  height: number;
  tiles: Phaser.GameObjects.Image[];
}

/** Bakgrund i flera lager som rullar olika fort och upprepas utan skarv. */
export class Bakgrund {
  private readonly layers: Layer[] = [];
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.add('mark', SCROLL.layers.ground, 0);
    this.add('kant', SCROLL.layers.edge, 50);
    this.add('krontak', SCROLL.layers.canopy, 90);
  }

  update(scrolled: number): void {
    for (const { factor, height, tiles } of this.layers) {
      const offset = Math.round((scrolled * factor) % height);
      tiles.forEach((tile, i) => tile.setY((i - 1) * height + offset));
    }
  }

  private add(key: string, factor: number, depth: number): void {
    const height = this.scene.textures.get(key).getSourceImage().height;
    const count = Math.ceil(DISPLAY.height / height) + 1;
    const tiles = Array.from({ length: count }, () =>
      this.scene.add.image(0, 0, key).setOrigin(0).setDepth(depth),
    );
    this.layers.push({ factor, height, tiles });
  }
}
