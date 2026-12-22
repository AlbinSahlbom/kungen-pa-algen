import type Phaser from 'phaser';
import { DISPLAY } from '../../config/display';
import { FLOW } from '../../config/river';
import type { World } from '../../systems/world';
import { UI } from '../ui/paneler';

/** Skummet rör sig lite fortare än älgen dras, så att riktningen syns tydligt. */
const DRIFT = 1.8;
const ARROW_GAP = 40;

/** Skum som driver med strömmen, och pilar som visar åt vilket håll den drar. */
export class StromVy {
  private tiles: Phaser.GameObjects.Image[] = [];
  private key = '';
  private drift = 0;
  private readonly arrows: Phaser.GameObjects.Graphics;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.arrows = scene.add.graphics().setDepth(14);
  }

  update({ flow, level, scrolled }: World, dt: number): void {
    this.arrows.clear();
    this.use(`${level?.content.assets ?? ''}-skum`);
    if (this.tiles.length === 0) return;
    this.drift += flow * DRIFT * dt;
    const size = this.tiles[0]?.height ?? DISPLAY.width;
    const x = ((this.drift % size) + size) % size;
    const y = (scrolled * 1.12) % size;
    this.tiles.forEach((tile, i) => {
      const column = i % 2;
      const row = Math.floor(i / 2);
      tile.setPosition(Math.round(x + (column - 1) * size), Math.round(y + (row - 1) * size));
    });
    if (Math.abs(flow) >= FLOW.visibleFrom) this.drawArrows(flow);
  }

  private use(key: string): void {
    if (key === this.key) return;
    this.key = key;
    for (const tile of this.tiles) tile.destroy();
    this.tiles = [];
    if (!this.scene.textures.exists(key)) return;
    const { height } = this.scene.textures.get(key).getSourceImage();
    const rows = Math.ceil(DISPLAY.height / height) + 1;
    this.tiles = Array.from({ length: rows * 2 }, () =>
      this.scene.add.image(0, 0, key).setOrigin(0).setDepth(3).setAlpha(0.75),
    );
  }

  private drawArrows(flow: number): void {
    const direction = Math.sign(flow);
    const offset = ((this.drift % ARROW_GAP) + ARROW_GAP) % ARROW_GAP;
    this.arrows.fillStyle(UI.goldLight, Math.min(0.75, Math.abs(flow) / 65));
    for (const y of [170, 290]) {
      for (let x = offset - ARROW_GAP; x < DISPLAY.width + ARROW_GAP; x += ARROW_GAP) {
        this.arrows.fillTriangle(x, y - 5, x, y + 5, x + 7 * direction, y);
      }
    }
  }
}
