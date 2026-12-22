import { DISPLAY } from '../config/display';
import { app } from '../platform/app';
import { MenyScene } from './MenyScene';
import { addButton } from './ui/knapp';
import { drawPanel } from './ui/paneler';
import { addText } from './ui/text';
import type { SpelScene } from './SpelScene';

/** Ligger ovanpå spelet medan det är pausat. */
export class PausScene extends MenyScene {
  constructor() {
    super('Paus');
  }

  protected build(): string {
    const panel = this.add.graphics();
    panel.fillStyle(0x0d1a17, 0.6).fillRect(0, 0, DISPLAY.width, DISPLAY.height);
    drawPanel(panel, { x: 30, y: 110, w: 180, h: 160 });
    addText(this, DISPLAY.width / 2, 124, 'Paus', { size: 2, color: 'guld', align: 0.5 });
    this.menu.set([
      addButton(
        this,
        { x: 45, y: 164, w: 150, h: 28 },
        {
          label: () => 'Fortsätt',
          activate: () => this.goBack(),
        },
      ),
      addButton(
        this,
        { x: 45, y: 196, w: 150, h: 28 },
        {
          label: () => 'Inställningar',
          activate: () => {
            this.scene.stop();
            this.scene.launch('Inställningar', { fromPause: true });
          },
        },
      ),
      addButton(
        this,
        { x: 45, y: 228, w: 150, h: 28 },
        {
          label: () => 'Avsluta rundan',
          activate: () => {
            this.scene.stop();
            (this.scene.get('Spel') as SpelScene).endRound();
          },
        },
      ),
    ]);
    return 'Paus';
  }

  override update(): void {
    // Samma knapp som pausar ska också kunna fortsätta.
    const input = app().input.poll();
    if (input.pause || input.back) this.goBack();
    else this.menu.update(input);
  }

  protected override goBack(): void {
    this.scene.stop();
    this.scene.resume('Spel');
  }
}
