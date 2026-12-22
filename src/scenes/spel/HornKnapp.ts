import type Phaser from 'phaser';
import { DISPLAY } from '../../config/display';
import type { Rect } from '../../systems/input';

import { addSprite } from '../sprites';

const RADIUS = 21;
const MARGIN = 30;
const TOUCH = 64;

/** Mätare för hornstöten. På pekskärm är den också knappen. */
export class HornKnapp {
  zone: Rect = { x: 0, y: 0, w: TOUCH, h: TOUCH };
  private x = 0;
  private readonly y = DISPLAY.height - MARGIN;
  private readonly icon: Phaser.GameObjects.Image;
  private readonly gauge: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.gauge = scene.add.graphics().setDepth(100);
    this.icon = addSprite(scene, 0, this.y, 'hornikon').setDepth(101);
  }

  place(side: 'left' | 'right'): void {
    this.x = side === 'right' ? DISPLAY.width - MARGIN : MARGIN;
    this.zone = { x: this.x - TOUCH / 2, y: this.y - TOUCH / 2, w: TOUCH, h: TOUCH };
  }

  update(charge: number): void {
    const ready = charge >= 1;
    const top = -Math.PI / 2;
    this.icon.setPosition(this.x, this.y).setAlpha(ready ? 1 : 0.5);
    this.gauge
      .clear()
      .fillStyle(0x0d1a17, 0.55)
      .fillCircle(this.x, this.y, RADIUS)
      .fillStyle(ready ? 0xf2c14e : 0x8b9a86, ready ? 0.85 : 0.6)
      .slice(this.x, this.y, RADIUS - 3, top, top + Math.PI * 2 * Math.max(0.001, charge), false)
      .fillPath()
      .lineStyle(2, ready ? 0xfbe8a0 : 0x4a5a50, 1)
      .strokeCircle(this.x, this.y, RADIUS);
  }
}
