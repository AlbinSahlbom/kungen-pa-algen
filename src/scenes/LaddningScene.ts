import Phaser from 'phaser';
import { DISPLAY } from '../config/display';
import { app } from '../platform/app';
import { loadGroup } from '../platform/loader';
import { saveForOffline } from '../platform/pwa';
import { UI } from './ui/paneler';

const BAR = { x: 60, y: 196, w: 120, h: 8 } as const;

/** Visas medan det som behövs för att starta laddas. */
export class LaddningScene extends Phaser.Scene {
  constructor() {
    super('Laddning');
  }

  create(): void {
    app().announce('Laddar');
    const bar = this.add.graphics();
    const draw = (part: number): void => {
      bar
        .clear()
        .fillStyle(UI.line)
        .fillRect(BAR.x - 2, BAR.y - 2, BAR.w + 4, BAR.h + 4)
        .fillStyle(UI.dark)
        .fillRect(BAR.x, BAR.y, BAR.w, BAR.h)
        .fillStyle(UI.gold)
        .fillRect(BAR.x, BAR.y, Math.round(BAR.w * part), BAR.h);
    };
    draw(0);
    this.loadAll(draw).then(
      () => {
        void saveForOffline();
        this.scene.start('Titel');
      },
      () => {
        // Pixeltypsnittet kan vara det som saknas, så här används ett vanligt typsnitt.
        const style = { fontFamily: 'monospace', fontSize: 12, color: '#f4ead0', align: 'center' };
        this.add
          .text(DISPLAY.width / 2, 230, 'Det gick inte att ladda spelet.\nFörsök igen', style)
          .setOrigin(0.5, 0);
        this.events.on('update', () => {
          const { tap, confirm } = app().input.poll();
          if (tap || confirm) this.scene.restart();
        });
      },
    );
  }

  /** Hämtar det gemensamma och sedan den första banan. */
  private async loadAll(draw: (part: number) => void): Promise<void> {
    await loadGroup(this, 'grund', (part) => draw(part * 0.7));
    await loadGroup(this, 'bana1', (part) => draw(0.7 + part * 0.3));
  }
}
