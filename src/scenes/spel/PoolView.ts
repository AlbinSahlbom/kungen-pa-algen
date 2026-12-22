import type Phaser from 'phaser';
import type { Pool, Pooled } from '../../systems/pool';

/** Ritar allt i en pool. Varje objekt i poolen har en egen bild som återanvänds. */
export class PoolView<T extends Pooled> {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private readonly scene: Phaser.Scene;
  private readonly pool: Pool<T>;
  private readonly depth: number;
  private readonly draw: (image: Phaser.GameObjects.Image, item: T) => void;

  constructor(
    scene: Phaser.Scene,
    pool: Pool<T>,
    depth: number,
    draw: (image: Phaser.GameObjects.Image, item: T) => void,
  ) {
    this.scene = scene;
    this.pool = pool;
    this.depth = depth;
    this.draw = draw;
  }

  update(): void {
    this.pool.items.forEach((item, i) => {
      const image = (this.images[i] ??= this.scene.add
        .image(0, 0, '__DEFAULT')
        .setDepth(this.depth));
      image.setVisible(item.active);
      if (item.active) this.draw(image, item);
    });
  }
}
