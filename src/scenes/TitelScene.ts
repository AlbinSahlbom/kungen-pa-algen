import { DISPLAY } from '../config/display';
import { app } from '../platform/app';
import { composePortrait } from './hjalte/textur';
import { MenyScene } from './MenyScene';
import { NyVersion } from './ui/NyVersion';
import { addButton } from './ui/knapp';
import { addText } from './ui/text';

const CENTER = DISPLAY.width / 2;

export class TitelScene extends MenyScene {
  private newVersion!: NyVersion;

  constructor() {
    super('Titel');
  }

  protected build(): string {
    app().audio.music('titel');
    this.add.image(0, 0, 'bakgrund-titel').setOrigin(0);
    this.add.image(CENTER, 12, 'logotyp').setOrigin(0.5, 0);
    this.add
      .image(CENTER, 268, composePortrait(this, app().save.data.upgrades), 'andas0')
      .setOrigin(0.5, 1);
    this.menu.set([
      addButton(
        this,
        { x: 50, y: 288, w: 140, h: 30 },
        {
          label: () => 'Spela',
          activate: () => this.scene.start('Karta'),
        },
      ),
      addButton(
        this,
        { x: 50, y: 324, w: 140, h: 30 },
        {
          label: () => 'Inställningar',
          activate: () => this.scene.start('Inställningar', { fromPause: false }),
        },
      ),
    ]);
    if (!app().save.available) {
      addText(this, CENTER, 262, 'Webbläsaren kan inte spara.', { color: 'rod', align: 0.5 });
      addText(this, CENTER, 275, 'Guldet försvinner när du stänger.', { color: 'rod', align: 0.5 });
    }
    this.newVersion = new NyVersion(this, this.menu, { x: 50, y: 360, w: 140, h: 30 }, 'Titel');
    return 'Titel';
  }

  override update(): void {
    this.newVersion.update();
    super.update();
  }
}
