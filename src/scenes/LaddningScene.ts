import Phaser from 'phaser';
import type { AssetGroupId } from '../assets/manifest';
import { DISPLAY } from '../config/display';
import { app } from '../platform/app';
import { loadOtherLevels } from './StartScene';
import { UI } from './ui/paneler';

const BAR = { x: 60, y: 196, w: 120, h: 8 } as const;

export interface LaddningData {
  groups: AssetGroupId[];
  /** Scenen som visas efteråt. En pausad scen fortsätter där den var. */
  then: { scene: string; data?: object; resume?: boolean };
}

/** Visas medan något som behövs direkt laddas. */
export class LaddningScene extends Phaser.Scene {
  private wanted!: LaddningData;
  private bar!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private failed = false;

  constructor() {
    super('Laddning');
  }

  init(data: LaddningData): void {
    this.wanted = data;
  }

  create(): void {
    this.failed = false;
    app().announce('Laddar');
    app().input.reset();
    this.add.graphics().fillStyle(UI.dark).fillRect(0, 0, DISPLAY.width, DISPLAY.height);
    this.bar = this.add.graphics();
    this.title = this.message(172, 'Laddar');
    const { groups } = this.wanted;
    // Den som ska användas först läggs sist, eftersom varje brådskande laddning går före.
    const loads = [...groups].reverse().map((id) => app().assets.load(id, true));
    Promise.all(loads).then(
      () => this.finish(),
      () => this.showFailure(),
    );
  }

  override update(): void {
    const { groups } = this.wanted;
    const part = groups.reduce((sum, id) => sum + app().assets.progress(id), 0) / groups.length;
    this.bar
      .clear()
      .fillStyle(UI.line)
      .fillRect(BAR.x - 2, BAR.y - 2, BAR.w + 4, BAR.h + 4)
      .fillStyle(UI.dark)
      .fillRect(BAR.x, BAR.y, BAR.w, BAR.h)
      .fillStyle(UI.gold)
      .fillRect(BAR.x, BAR.y, Math.round(BAR.w * part), BAR.h);
    const { tap, confirm } = app().input.poll();
    if (this.failed && (tap || confirm)) this.scene.restart(this.wanted);
  }

  private finish(): void {
    void app().offline.start();
    loadOtherLevels();
    const { scene, data, resume } = this.wanted.then;
    if (resume) {
      this.scene.stop();
      this.scene.resume(scene);
    } else {
      this.scene.start(scene, data);
    }
  }

  private showFailure(): void {
    this.failed = true;
    app().announce('Försök igen');
    this.title.setText('Det gick inte att ladda.');
    this.bar.setVisible(false);
    this.message(200, 'Försök igen');
  }

  /** Pixeltypsnittet kan vara det som laddas, så här används ett vanligt typsnitt. */
  private message(y: number, text: string): Phaser.GameObjects.Text {
    return this.add
      .text(DISPLAY.width / 2, y, text, {
        fontFamily: 'monospace',
        fontSize: 12,
        color: '#f4ead0',
      })
      .setOrigin(0.5, 0);
  }
}
