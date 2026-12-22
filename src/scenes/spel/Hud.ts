import type Phaser from 'phaser';
import type { World } from '../../systems/world';

const BAR = { x: 8, y: 8, w: 84, h: 8 };

/** Hälsa och annan information överst på skärmen. */
export class Hud {
  private readonly bars: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.bars = scene.add.graphics().setDepth(100);
  }

  update(world: World): void {
    const part = world.player.health / world.stats.maxHealth;
    this.bars
      .clear()
      .fillStyle(0x0d1a17)
      .fillRect(BAR.x - 2, BAR.y - 2, BAR.w + 4, BAR.h + 4)
      .fillStyle(0x4a2028)
      .fillRect(BAR.x, BAR.y, BAR.w, BAR.h)
      .fillStyle(part > 0.3 ? 0xd8464f : 0xff7a59)
      .fillRect(BAR.x, BAR.y, Math.ceil(BAR.w * part), BAR.h);
  }
}
