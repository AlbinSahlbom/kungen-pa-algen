import type Phaser from 'phaser';
import { PLAYER } from '../../config/balance';
import { DISPLAY } from '../../config/display';
import { currentAttack, dangerZones, warningZones, type Boss } from '../../entities/boss';
import type { Box } from '../../systems/collision';
import { show } from '../sprites';
import { UI } from '../ui/paneler';
import { flashWhenHit } from './blink';
import { bossFrame } from './rutor';

/** Ritar bossen och varningarna för dess attacker. */
export class BossVy {
  private readonly image: Phaser.GameObjects.Image;
  private readonly mark: Phaser.GameObjects.Image;
  /** Det som sveper över skärmen, ett per höjd. */
  private readonly sweeps: Phaser.GameObjects.Image[];
  private readonly beam: Phaser.GameObjects.Image;
  private readonly lane: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.lane = scene.add.graphics().setDepth(15);
    this.sweeps = [0, 1].map(() => {
      return scene.add.image(0, 0, '__DEFAULT').setDepth(43).setOrigin(0, 0.5).setVisible(false);
    });
    this.beam = scene.add.image(0, 0, '__DEFAULT').setDepth(43).setOrigin(0.5, 0).setVisible(false);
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
    for (const sweep of this.sweeps) sweep.setVisible(false);
    this.beam.setVisible(false);
    if (!boss) return;
    const shake = warning ? Math.round(Math.sin(boss.timer * 60)) : 0;
    const x = Math.round(boss.x);
    const y = Math.round(boss.y);
    flashWhenHit(this.image, boss.sinceHit);
    show(this.image, bossFrame(boss)).setPosition(x + shake, y);
    this.mark.setPosition(x, y - 46);
    if (warning && currentAttack(boss).type === 'rusning') this.drawLane(boss);
    for (const zone of warningZones(boss)) {
      if (currentAttack(boss).type === 'stråle') this.drawBeamWarning(boss, zone);
      else this.drawBand(zone.y, zone.halfH, boss.timer);
    }
    this.drawBeam(boss);
    this.drawSweep(boss);
  }

  /** Höjden som bossen kommer att svepa över, med pilar i svepets riktning. */
  private drawBand(y: number, halfH: number, timer: number): void {
    this.lane
      .fillStyle(UI.red, 0.3)
      .fillRect(0, y - halfH, DISPLAY.width, halfH * 2)
      .fillStyle(UI.goldLight, 0.8);
    const offset = Math.floor((2 - timer) * 60) % 28;
    for (let x = offset - 28; x < DISPLAY.width; x += 28) {
      this.lane.fillTriangle(x, y - 9, x, y + 9, x + 9, y);
    }
  }

  /** Platsen där strålen börjar, med pilar åt det håll som den kommer att glida. */
  private drawBeamWarning({ direction, timer }: Boss, { x, y, halfW, halfH }: Box): void {
    this.lane
      .fillStyle(UI.red, 0.35)
      .fillRect(x - halfW, y - halfH, halfW * 2, halfH * 2)
      .fillStyle(UI.goldLight, 0.85);
    const step = Math.floor((2 - timer) * 30) % 14;
    for (let row = PLAYER.area.top; row < DISPLAY.height; row += 52) {
      for (const start of [16, 34, 52]) {
        const tip = x + (start + step) * direction;
        this.lane.fillTriangle(tip, row - 8, tip, row + 8, tip + 8 * direction, row);
      }
    }
  }

  private drawBeam(boss: Boss): void {
    const attack = currentAttack(boss);
    if (attack.type !== 'stråle' || boss.state !== 'anfaller') return;
    show(this.beam, `${attack.sprite}/${Math.floor(Math.abs(boss.laneX) / 4) % 2}`)
      .setPosition(Math.round(boss.laneX), Math.round(boss.y + boss.halfH - 4))
      .setVisible(true);
  }

  private drawSweep(boss: Boss): void {
    const attack = currentAttack(boss);
    if (attack.type !== 'svep' || boss.state !== 'anfaller') return;
    // Snabbt in över hela skärmen, kvar en stund och sedan tillbaka.
    const done = 1 - boss.timer / attack.strike;
    const out = Math.min(1, done * 4, (1 - done) * 5);
    dangerZones(boss).forEach(({ y }, i) => {
      const sweep = this.sweeps[i];
      if (!sweep) return;
      show(sweep, attack.sprite).setVisible(true);
      sweep.setPosition(Math.round(-sweep.width * (1 - out)), Math.round(y));
    });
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
