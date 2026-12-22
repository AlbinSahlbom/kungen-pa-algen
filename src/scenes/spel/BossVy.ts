import type Phaser from 'phaser';
import { DISPLAY } from '../../config/display';
import { currentAttack, type Boss } from '../../entities/boss';
import { show } from '../sprites';
import { UI } from '../ui/paneler';
import { flashWhenHit } from './blink';
import { bossFrame } from './rutor';

/** Ritar bossen och varningarna för dess attacker. */
export class BossVy {
  private readonly image: Phaser.GameObjects.Image;
  private readonly mark: Phaser.GameObjects.Image;
  private readonly lane: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.lane = scene.add.graphics().setDepth(15);
    this.image = scene.add.image(0, 0, '__DEFAULT').setDepth(35).setVisible(false);
    this.mark = show(scene.add.image(0, 0, '__DEFAULT'), 'utrop')
      .setDepth(60)
      .setVisible(false);
  }

  update(boss: Boss | null): void {
    this.lane.clear();
    this.image.setVisible(boss !== null);
    const warning = boss?.state === 'varnar';
    this.mark.setVisible(warning);
    if (!boss) return;
    const shake = warning ? Math.round(Math.sin(boss.timer * 60)) : 0;
    const x = Math.round(boss.x);
    const y = Math.round(boss.y);
    flashWhenHit(this.image, boss.sinceHit);
    show(this.image, bossFrame(boss)).setPosition(x + shake, y);
    this.mark.setPosition(x, y - 46);
    if (warning && currentAttack(boss).type === 'rusning') this.drawLane(boss);
  }

  /** Filen där bossen kommer att rusa, med pilar så att den syns även utan färg. */
  private drawLane({ laneX, halfW, timer, y }: Boss): void {
    const half = halfW + 4;
    const top = Math.max(0, y + 20);
    this.lane
      .fillStyle(UI.red, 0.3)
      .fillRect(laneX - half, top, half * 2, DISPLAY.height - top)
      .fillStyle(UI.goldLight, 0.8);
    const offset = Math.floor((1 - timer) * 60) % 28;
    for (let row = top + offset; row < DISPLAY.height; row += 28) {
      this.lane.fillTriangle(laneX - 9, row, laneX + 9, row, laneX, row + 9);
    }
  }
}
