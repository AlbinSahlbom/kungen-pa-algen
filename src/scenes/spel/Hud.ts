import type Phaser from 'phaser';
import type { Rect } from '../../systems/input';
import { addSprite } from '../sprites';
import type { World } from '../../systems/world';
import { DISPLAY } from '../../config/display';
import { ITEM_IDS, ITEMS, type ItemId } from '../../config/items';

/** Ytan där man kan trycka för att pausa. Större än symbolen, så att den är lätt att träffa. */
export const PAUSE_ZONE: Rect = { x: DISPLAY.width - 40, y: 0, w: 40, h: 40 };

const BAR = { x: 8, y: 8, w: 84, h: 8 };

/** Hälsa och annan information överst på skärmen. */
export class Hud {
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly icons: { id: ItemId; image: Phaser.GameObjects.Image }[];

  constructor(scene: Phaser.Scene) {
    this.bars = scene.add.graphics().setDepth(100);
    this.icons = ITEM_IDS.map((id) => ({
      id,
      image: addSprite(scene, 0, 0, ITEMS[id].sprite).setDepth(101).setVisible(false),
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
    this.bars
      .fillStyle(0x0d1a17, 0.6)
      .fillRect(DISPLAY.width - 24, 6, 18, 18)
      .fillStyle(0xf4ead0)
      .fillRect(DISPLAY.width - 19, 10, 3, 10)
      .fillRect(DISPLAY.width - 14, 10, 3, 10);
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
