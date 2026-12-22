import type Phaser from 'phaser';
import type { Splash } from '../../entities/splashes';
import type { Pool } from '../../systems/pool';
import { show } from '../sprites';
import { UI } from '../ui/paneler';
import { PoolView } from './PoolView';

const ARC = 90;

/** Markerade platser på marken och grytorna som är på väg dit. */
export class GrytVy {
  private readonly marks: Phaser.GameObjects.Graphics;
  private readonly pots: PoolView<Splash>;
  private readonly pool: Pool<Splash>;

  constructor(scene: Phaser.Scene, pool: Pool<Splash>) {
    this.pool = pool;
    // Markeringarna syns även genom dimman.
    this.marks = scene.add.graphics().setDepth(56);
    this.pots = new PoolView(scene, pool, 58, (image, splash) => {
      const done = 1 - splash.left / splash.flight;
      const x = splash.fromX + (splash.x - splash.fromX) * done;
      const y = splash.fromY + (splash.y - splash.fromY) * done;
      show(image, splash.sprite)
        .setPosition(Math.round(x), Math.round(y - Math.sin(done * Math.PI) * ARC))
        .setRotation(done * Math.PI * 2);
    });
  }

  update(): void {
    this.marks.clear();
    this.pool.each(({ x, y, radius, left, flight }) => {
      const part = 1 - left / flight;
      const top = Math.round(y);
      this.marks
        .fillStyle(UI.red, 0.28)
        .fillCircle(x, top, radius)
        .fillStyle(UI.red, 0.45)
        .fillCircle(x, top, Math.max(1, radius * part))
        .lineStyle(2, UI.goldLight, 0.9)
        .strokeCircle(x, top, radius)
        // Ett kryss gör att platsen syns även utan färg.
        .lineBetween(x - 5, top - 5, x + 5, top + 5)
        .lineBetween(x - 5, top + 5, x + 5, top - 5);
    });
    this.pots.update();
  }
}
