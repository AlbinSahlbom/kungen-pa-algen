import type Phaser from 'phaser';
import type { Rect } from '../../systems/input';
import type { Boss } from '../../entities/boss';
import { UI } from '../ui/paneler';
import { addText, type Label } from '../ui/text';
import { addSprite } from '../sprites';
import type { World } from '../../systems/world';
import { DISPLAY } from '../../config/display';
import { ITEM_IDS, ITEMS, type ItemId } from '../../config/items';

/** Ytan där man kan trycka för att pausa. Större än symbolen, så att den är lätt att träffa. */
export const PAUSE_ZONE: Rect = { x: DISPLAY.width - 40, y: 0, w: 40, h: 40 };

const BAR = { x: 8, y: 8, w: 84, h: 8 };
const BOSS_BAR = { x: 44, y: 38, w: 152, h: 6 };

/** Hälsa och annan information överst på skärmen. */
export class Hud {
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly icons: { id: ItemId; image: Phaser.GameObjects.Image }[];

  private readonly bossName: Label;
  private readonly gold: Label;

  constructor(scene: Phaser.Scene) {
    addSprite(scene, 104, 12, 'mynt/0').setDepth(101);
    this.gold = addText(scene, 112, 5, '0', { color: 'guld', depth: 101 });
    this.bossName = addText(scene, DISPLAY.width / 2, 23, '', { align: 0.5, depth: 101 });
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
      .fillStyle(UI.dark)
      .fillRect(BAR.x - 2, BAR.y - 2, BAR.w + 4, BAR.h + 4)
      .fillStyle(0x4a2028)
      .fillRect(BAR.x, BAR.y, BAR.w, BAR.h)
      .fillStyle(part > 0.3 ? 0xd8464f : 0xff7a59)
      .fillRect(BAR.x, BAR.y, Math.ceil(BAR.w * part), BAR.h);
    this.bars
      .fillStyle(UI.dark, 0.6)
      .fillRect(DISPLAY.width - 24, 6, 18, 18)
      .fillStyle(0xf4ead0)
      .fillRect(DISPLAY.width - 19, 10, 3, 10)
      .fillRect(DISPLAY.width - 14, 10, 3, 10);
    this.gold.set(`${Math.floor(world.gold)}`);
    this.showProgress(world);
    this.showEffects(world);
    this.showBoss(world.boss);
  }

  /** Hur långt det är kvar till bossen. */
  private showProgress({ stage, stageTime, level }: World): void {
    if (!level) return;
    const part = stage === 'bana' ? Math.min(1, stageTime / level.content.seconds) : 1;
    this.bars
      .fillStyle(UI.dark)
      .fillRect(BAR.x - 2, BAR.y + BAR.h + 2, BAR.w + 4, 4)
      .fillStyle(UI.line)
      .fillRect(BAR.x, BAR.y + BAR.h + 3, Math.round(BAR.w * part), 2);
  }

  /** Aktiva föremål med en mätare för tiden som är kvar. */
  private showEffects(world: World): void {
    let y = 34;
    for (const { id, image } of this.icons) {
      const left = world.player.effects[id];
      image.setVisible(left > 0);
      if (left <= 0) continue;
      image.setPosition(16, y);
      this.bars
        .fillStyle(UI.dark)
        .fillRect(8, y + 9, 16, 3)
        .fillStyle(UI.gold)
        .fillRect(8, y + 9, Math.ceil((16 * left) / ITEMS[id].seconds), 3);
      y += 24;
    }
  }

  private showBoss(boss: Boss | null): void {
    this.bossName.object.setVisible(boss !== null);
    if (!boss) return;
    this.bossName.set(boss.def.name);
    const part = boss.health / boss.def.health;
    this.bars
      .fillStyle(UI.dark)
      .fillRect(BOSS_BAR.x - 2, BOSS_BAR.y - 2, BOSS_BAR.w + 4, BOSS_BAR.h + 4)
      .fillStyle(0x4a2028)
      .fillRect(BOSS_BAR.x, BOSS_BAR.y, BOSS_BAR.w, BOSS_BAR.h)
      .fillStyle(UI.gold)
      .fillRect(BOSS_BAR.x, BOSS_BAR.y, Math.ceil(BOSS_BAR.w * part), BOSS_BAR.h);
  }
}
