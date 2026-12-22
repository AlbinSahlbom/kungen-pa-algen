import { DISPLAY } from '../config/display';
import type { Records } from '../platform/saveData';
import { app } from '../platform/app';
import type { RoundResult } from '../systems/economy';
import { MenyScene } from './MenyScene';
import { addButton } from './ui/knapp';
import { drawPanel } from './ui/paneler';
import { addText } from './ui/text';

export interface ResultatData {
  result: RoundResult;
  beaten: (keyof Records)[];
}

const CENTER = DISPLAY.width / 2;
const number = new Intl.NumberFormat('sv-SE');

export class ResultatScene extends MenyScene {
  private shown!: ResultatData;

  constructor() {
    super('Resultat');
  }

  init(data: ResultatData): void {
    this.shown = data;
  }

  protected build(): string {
    app().audio.music('stall');
    const { result, beaten } = this.shown;
    const { records, gold } = app().save.data;
    drawPanel(this.add.graphics(), { x: 16, y: 40, w: 208, h: 270 });
    addText(this, CENTER, 54, result.won ? 'Seger!' : 'Rundan är slut', {
      size: 2,
      color: 'guld',
      align: 0.5,
    });

    const rows: [string, keyof Records, string][] = [
      ['Sträcka', 'distance', ' m'],
      ['Besegrade fiender', 'kills', ''],
      ['Guld', 'gold', ''],
    ];
    rows.forEach(([label, key, unit], i) => {
      const y = 96 + i * 50;
      const best = beaten.includes(key);
      addText(this, 30, y, label);
      addText(this, 210, y, number.format(result[key]) + unit, { color: 'guld', align: 1 });
      addText(
        this,
        210,
        y + 16,
        best ? 'Nytt rekord!' : `Rekord: ${number.format(records[key])}${unit}`,
        { color: best ? 'gron' : 'gra', align: 1 },
      );
    });

    addText(this, 30, 270, 'Guld i kistan');
    addText(this, 210, 270, number.format(gold), { color: 'guld', align: 1 });

    this.menu.set([
      addButton(
        this,
        { x: 40, y: 330, w: 160, h: 32 },
        {
          label: () => 'Till stallet',
          activate: () => this.scene.start('Stall'),
        },
      ),
    ]);
    return 'Resultat';
  }
}
