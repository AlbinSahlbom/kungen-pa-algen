import type Phaser from 'phaser';
import type { World } from '../../systems/world';
import { ITEM_IDS, ITEMS, type ItemId } from '../../config/items';

const BAR = { x: 8, y: 8, w: 84, h: 8 };

/** Hälsa och annan information överst på skärmen. */
export class Hud {
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly icons: { id: ItemId; image: Phaser.GameObjects.Image }[];

  constructor(scene: Phaser.Scene) {
    this.bars = scene.add.graphics().setDepth(100);
    this.icons = ITEM_IDS.map((id) => ({
      id,
      image: scene.add.image(0, 0, ITEMS[id].sprite).setDepth(101).setVisible(false),
    }));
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
    this.showEffects(world);
  }

  /** Aktiva föremål med en mätare för tiden som är kvar. */
  private showEffects(world: World): void {
    let x = BAR.x + 8;
    for (const { id, image } of this.icons) {
      const left = world.player.effects[id];
      image.setVisible(left > 0);
      if (left <= 0) continue;
      image.setPosition(x, 32);
      this.bars
        .fillStyle(0x0d1a17)
        .fillRect(x - 8, 42, 16, 3)
        .fillStyle(0xf2c14e)
        .fillRect(x - 8, 42, Math.ceil((16 * left) / ITEMS[id].seconds), 3);
      x += 20;
    }
  }
}
