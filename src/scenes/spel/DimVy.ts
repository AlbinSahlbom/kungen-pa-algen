import type Phaser from 'phaser';
import type { World } from '../../systems/world';

/** Under varningstecknen men ovanpå allt som rör sig på banan. */
const DEPTH = 55;
const MAX_ALPHA = 0.96;

/** Dimman följer älgen, så att bara det närmaste syns. */
export class DimVy {
  private image: Phaser.GameObjects.Image | null = null;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  update({ fog, level, player }: World): void {
    const key = `${level?.content.assets ?? ''}-dimma`;
    if (fog <= 0 || !this.scene.textures.exists(key)) {
      this.image?.setVisible(false);
      return;
    }
    this.image ??= this.scene.add.image(0, 0, key).setDepth(DEPTH);
    this.image
      .setTexture(key)
      .setVisible(true)
      .setAlpha(fog * MAX_ALPHA)
      .setPosition(Math.round(player.x), Math.round(player.y));
  }
}
