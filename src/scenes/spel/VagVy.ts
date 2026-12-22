import type Phaser from 'phaser';
import { DISPLAY } from '../../config/display';
import { pathAhead, type Enemy } from '../../entities/enemies';
import type { Pool } from '../../systems/pool';
import { UI } from '../ui/paneler';

const EVERY = 0.09;
const LONGEST = 2.4;

/** Prickar som visar vägen för fiender som inte anfaller rakt fram. */
export class VagVy {
  private readonly dots: Phaser.GameObjects.Graphics;
  private readonly enemies: Pool<Enemy>;

  constructor(scene: Phaser.Scene, enemies: Pool<Enemy>) {
    this.enemies = enemies;
    this.dots = scene.add.graphics().setDepth(16);
  }

  update(): void {
    this.dots.clear();
    this.enemies.each((enemy) => {
      if (enemy.state !== 'varnar') return;
      for (let time = EVERY; time < LONGEST; time += EVERY) {
        const point = pathAhead(enemy, time);
        if (!point || point.y > DISPLAY.height) return;
        const x = Math.round(point.x);
        const y = Math.round(point.y);
        // Mörk kant, så att prickarna syns på både is och snö.
        this.dots.fillStyle(UI.red, 0.9).fillRect(x - 2, y - 2, 5, 5);
        this.dots.fillStyle(UI.goldLight, 1).fillRect(x - 1, y - 1, 3, 3);
      }
    });
  }
}
