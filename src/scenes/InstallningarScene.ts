import { DISPLAY } from '../config/display';
import { app } from '../platform/app';
import { exportCode, importCode } from '../platform/saveCode';
import { defaultSave, type Settings } from '../platform/saveData';
import { copyText, showTextDialog } from '../platform/textDialog';
import { MenyScene } from './MenyScene';
import { addButton } from './ui/knapp';
import type { MenuItem } from './ui/Meny';
import { drawPanel } from './ui/paneler';
import { addText } from './ui/text';

type Toggle = 'music' | 'sfx' | 'shake';

export interface InstallningarData {
  /** Sant när scenen ligger ovanpå ett pausat spel. */
  fromPause: boolean;
}

const CENTER = DISPLAY.width / 2;
const BUTTON = { x: 20, w: 200, h: 30 } as const;

export class InstallningarScene extends MenyScene {
  private fromPause = false;

  constructor() {
    super('Inställningar');
  }

  init({ fromPause }: InstallningarData): void {
    this.fromPause = fromPause;
  }

  protected build(): string {
    this.add.graphics().fillStyle(0x0d1a17).fillRect(0, 0, DISPLAY.width, DISPLAY.height);
    addText(this, CENTER, 18, 'Inställningar', { size: 2, color: 'guld', align: 0.5 });
    const items = [
      this.toggle(58, 'Musik', 'music'),
      this.toggle(94, 'Ljudeffekter', 'sfx'),
      this.toggle(130, 'Skärmskakning', 'shake'),
      this.button(
        166,
        () => `Hornknapp: ${app().save.data.settings.hornSide === 'left' ? 'vänster' : 'höger'}`,
        () => this.change((s) => (s.hornSide = s.hornSide === 'left' ? 'right' : 'left')),
      ),
    ];
    if (!this.fromPause) {
      items.push(
        this.button(
          212,
          () => 'Exportera sparning',
          () => this.exportSave(),
        ),
        this.button(
          248,
          () => 'Importera sparning',
          () => this.importSave(),
        ),
        this.button(
          284,
          () => 'Nollställ spelet',
          () => this.askReset(),
        ),
      );
    }
    items.push(
      this.button(
        350,
        () => 'Tillbaka',
        () => this.goBack(),
      ),
    );
    this.menu.set(items);
    return 'Inställningar';
  }

  protected override goBack(): void {
    if (this.fromPause) {
      this.scene.stop();
      this.scene.launch('Paus');
    } else {
      this.scene.start('Titel');
    }
  }

  private button(y: number, label: () => string, activate: () => void): MenuItem {
    return addButton(this, { ...BUTTON, y }, { label, activate });
  }

  private toggle(y: number, name: string, key: Toggle): MenuItem {
    return this.button(
      y,
      () => `${name}: ${app().save.data.settings[key] ? 'på' : 'av'}`,
      () => this.change((settings) => (settings[key] = !settings[key])),
    );
  }

  private change(edit: (settings: Settings) => void): void {
    app().save.update((data) => edit(data.settings));
    app().audio.refresh();
    this.menu.redraw();
  }

  private exportSave(): void {
    showTextDialog({
      title: 'Exportera sparning',
      help: 'Kopiera koden och spara den på ett säkert ställe.',
      value: exportCode(app().save.data),
      action: 'Kopiera',
      onAction: async (text) =>
        (await copyText(text)) ? 'Koden är kopierad.' : 'Markera koden och kopiera den själv.',
    });
  }

  private importSave(): void {
    showTextDialog({
      title: 'Importera sparning',
      help: 'Klistra in en kod. Det du har sparat nu ersätts.',
      action: 'Importera',
      onAction: (text) => {
        const data = importCode(text);
        if (!data) return 'Koden är ogiltig. Ingenting har ändrats.';
        app().save.data = data;
        app().save.persist();
        app().audio.refresh();
        this.scene.restart({ fromPause: false } satisfies InstallningarData);
        return null;
      },
    });
  }

  /** Nollställer guld, uppgraderingar, banor och rekord men behåller inställningarna. */
  private askReset(): void {
    const panel = this.add.graphics().setDepth(20);
    panel.fillStyle(0x0d1a17, 0.7).fillRect(0, 0, DISPLAY.width, DISPLAY.height);
    drawPanel(panel, { x: 14, y: 130, w: 212, h: 130 });
    addText(this, CENTER, 144, 'Nollställa spelet?', { color: 'guld', align: 0.5, depth: 21 });
    addText(this, CENTER, 166, 'Guld, uppgraderingar,', { align: 0.5, depth: 21 });
    addText(this, CENTER, 180, 'banor och rekord försvinner.', { align: 0.5, depth: 21 });
    const restart = (): void => {
      this.scene.restart({ fromPause: false } satisfies InstallningarData);
    };
    this.menu.set([
      addButton(
        this,
        { x: 24, y: 212, w: 92, h: 32 },
        {
          label: () => 'Nej',
          depth: 21,
          activate: restart,
        },
      ),
      addButton(
        this,
        { x: 124, y: 212, w: 92, h: 32 },
        {
          label: () => 'Ja',
          depth: 21,
          activate: () => {
            const { save } = app();
            save.data = { ...defaultSave(), settings: save.data.settings };
            save.persist();
            restart();
          },
        },
      ),
    ]);
  }
}
