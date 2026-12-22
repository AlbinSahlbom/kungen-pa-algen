import type Phaser from 'phaser';
import { LEVELS, type LevelDef } from '../config/levels';
import { app } from '../platform/app';
import { statusOf } from '../systems/progress';
import type { LaddningData } from './LaddningScene';
import { MenyScene } from './MenyScene';
import type { SpelData } from './SpelScene';
import { NyVersion } from './ui/NyVersion';
import { addButton } from './ui/knapp';
import type { MenuItem } from './ui/Meny';
import { drawPanel, UI } from './ui/paneler';
import { addText, type Label } from './ui/text';

/** Banornas platser på kartan, från skogen längst ner till borgen överst. */
const PLACES = [
  { x: 64, y: 252 },
  { x: 142, y: 246 },
  { x: 188, y: 204 },
  { x: 118, y: 186 },
  { x: 70, y: 144 },
  { x: 100, y: 106 },
  { x: 158, y: 122 },
  { x: 200, y: 106 },
] as const;
const NODE = 28;

export class KartaScene extends MenyScene {
  private selected = LEVELS[0] as LevelDef;
  private info!: { name: Label; status: Label };

  private newVersion!: NyVersion;

  constructor() {
    super('Karta');
  }

  protected build(): string {
    app().audio.music('stall');
    this.add.image(0, 0, 'bakgrund-karta').setOrigin(0);
    addText(this, 8, 4, 'Kartan', { color: 'guld' });
    this.drawPath(this.add.graphics());
    drawPanel(this.add.graphics(), { x: 6, y: 298, w: 228, h: 50 });
    this.info = {
      name: addText(this, 14, 305, '', { color: 'guld' }),
      status: addText(this, 14, 326, ''),
    };
    const nodes = LEVELS.map((level) => this.addNode(level));
    const { unlockedLevel } = app().save.data;
    const last = LEVELS.filter((level) => statusOf(level, unlockedLevel) === 'öppen').length;
    this.menu.set(
      [
        ...nodes,
        addButton(
          this,
          { x: 6, y: 356, w: 90, h: 34 },
          {
            label: () => 'Rid ut',
            activate: () => this.ride(),
          },
        ),
        addButton(
          this,
          { x: 100, y: 356, w: 76, h: 34 },
          {
            label: () => 'Stall',
            activate: () => this.scene.start('Stall'),
          },
        ),
        addButton(
          this,
          { x: 180, y: 356, w: 54, h: 34 },
          {
            label: () => 'Titel',
            activate: () => this.goBack(),
          },
        ),
      ],
      Math.max(0, last - 1),
    );
    this.newVersion = new NyVersion(this, this.menu, { x: 112, y: 1, w: 126, h: 24 }, 'Karta');
    return 'Karta';
  }

  override update(): void {
    this.newVersion.update();
    super.update();
  }

  protected override goBack(): void {
    this.scene.start('Titel');
  }

  private drawPath(g: Phaser.GameObjects.Graphics): void {
    for (let i = 1; i < PLACES.length; i++) {
      const from = PLACES[i - 1];
      const to = PLACES[i];
      if (!from || !to) continue;
      const dots = Math.floor(Math.hypot(to.x - from.x, to.y - from.y) / 9);
      g.fillStyle(UI.red);
      for (let d = 1; d < dots; d++) {
        const part = d / dots;
        g.fillRect(
          Math.round(from.x + (to.x - from.x) * part),
          Math.round(from.y + (to.y - from.y) * part),
          3,
          3,
        );
      }
    }
  }

  private addNode(level: LevelDef): MenuItem {
    const place = PLACES[level.id - 1] ?? PLACES[0];
    const rect = { x: place.x - NODE / 2, y: place.y - NODE / 2, w: NODE, h: NODE };
    const status = statusOf(level, app().save.data.unlockedLevel);
    const g = this.add.graphics().setDepth(5);
    // Låsta banor har ett hänglås i stället för en siffra, så att det syns utan färg.
    if (status === 'öppen') {
      addText(this, place.x, place.y - 6, `${level.id}`, { align: 0.5, color: 'guld' });
    }
    return {
      rect,
      selectFirst: true,
      focus: () => {
        this.selected = level;
        this.refreshInfo();
      },
      activate: () => this.ride(),
      draw: (focused) => {
        const chosen = this.selected === level;
        g.clear();
        drawPanel(g, rect, {
          fill: status === 'öppen' ? UI.panelLight : UI.dark,
          line: focused ? UI.goldLight : chosen ? UI.gold : UI.line,
        });
        if (status === 'öppen') return;
        g.fillStyle(UI.line)
          .fillRect(place.x - 6, place.y - 1, 12, 8)
          .fillRect(place.x - 4, place.y - 7, 2, 6)
          .fillRect(place.x + 2, place.y - 7, 2, 6)
          .fillRect(place.x - 4, place.y - 8, 8, 2);
      },
    };
  }

  private refreshInfo(): void {
    const { id, name, goldFactor } = this.selected;
    this.info.name.set(`${id}. ${name}`);
    const status = statusOf(this.selected, app().save.data.unlockedLevel);
    if (status === 'snart') this.info.status.set('Kommer snart', 'gra');
    else if (status === 'låst') this.info.status.set('Låst. Besegra bossen innan.', 'gra');
    else this.info.status.set(`Guld x${goldFactor.toFixed(2).replace('.', ',')}`, 'vit');
  }

  private ride(): void {
    if (statusOf(this.selected, app().save.data.unlockedLevel) !== 'öppen') {
      app().audio.play('nekad');
      return;
    }
    const data: SpelData = { level: this.selected.id };
    const assets = this.selected.content?.assets;
    if (!assets || app().assets.isLoaded(assets)) this.scene.start('Spel', data);
    else {
      this.scene.start('Laddning', {
        groups: [assets],
        then: { scene: 'Spel', data },
      } satisfies LaddningData);
    }
  }
}
