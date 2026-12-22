import { DISPLAY } from '../config/display';
import { app } from '../platform/app';
import { composePortrait } from './hjalte/textur';
import { MenyScene } from './MenyScene';
import { addButton } from './ui/knapp';
import { addText } from './ui/text';

const CENTER = DISPLAY.width / 2;

export class TitelScene extends MenyScene {
  constructor() {
    super('Titel');
  }

  protected build(): string {
    addText(this, CENTER, 70, 'Kungen', { size: 3, color: 'guld', align: 0.5 });
    addText(this, CENTER, 106, 'på älgen', { size: 2, color: 'guld', align: 0.5 });
    this.add
      .image(CENTER, 250, composePortrait(this, app().save.data.upgrades), 'andas0')
      .setOrigin(0.5, 1);
    this.menu.set([
      addButton(
        this,
        { x: 50, y: 270, w: 140, h: 30 },
        {
          label: () => 'Spela',
          activate: () => this.scene.start('Karta'),
        },
      ),
      addButton(
        this,
        { x: 50, y: 308, w: 140, h: 30 },
        {
          label: () => 'Inställningar',
          activate: () => this.scene.start('Inställningar', { fromPause: false }),
        },
      ),
    ]);
    if (!app().save.available) {
      addText(this, CENTER, 372, 'Webbläsaren kan inte spara.', { color: 'rod', align: 0.5 });
      addText(this, CENTER, 384, 'Guldet försvinner när du stänger.', { color: 'rod', align: 0.5 });
    }
    return 'Titel';
  }
}
