import type Phaser from 'phaser';
import type { AssetGroupId } from '../../assets/manifest';
import { SCROLL } from '../../config/balance';
import { DISPLAY } from '../../config/display';

/** Skuggorna från trädkronorna ska bara anas. */
const CANOPY_ALPHA = 0.16;

interface Layer {
  factor: number;
  height: number;
  tiles: Phaser.GameObjects.Image[];
}

/** Bakgrund i flera lager som rullar olika fort och upprepas utan skarv. */
export class Bakgrund {
  private layers: Layer[] = [];
  private current: AssetGroupId | null = null;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, assets: AssetGroupId) {
    this.scene = scene;
    this.use(assets);
  }

  /** Byter till en annan banas bakgrund. */
  use(assets: AssetGroupId): void {
    if (this.current === assets) return;
    this.current = assets;
    for (const { tiles } of this.layers) for (const tile of tiles) tile.destroy();
    this.layers = [];
    this.add(`${assets}-mark`, SCROLL.layers.ground, 0);
    this.add(`${assets}-kant`, SCROLL.layers.edge, 12);
    this.add(`${assets}-krontak`, SCROLL.layers.canopy, 90, CANOPY_ALPHA);
  }

  update(scrolled: number): void {
    for (const { factor, height, tiles } of this.layers) {
      const offset = Math.round((scrolled * factor) % height);
      tiles.forEach((tile, i) => tile.setY((i - 1) * height + offset));
    }
  }

  private add(key: string, factor: number, depth: number, alpha = 1): void {
    const height = this.scene.textures.get(key).getSourceImage().height;
    const count = Math.ceil(DISPLAY.height / height) + 1;
    const tiles = Array.from({ length: count }, () =>
      this.scene.add.image(0, 0, key).setOrigin(0).setDepth(depth).setAlpha(alpha),
    );
    this.layers.push({ factor, height, tiles });
  }
}
