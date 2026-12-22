import type Phaser from 'phaser';
import { DISPLAY } from '../config/display';
import { MAX_UPGRADE_LEVEL, UPGRADE_IDS, UPGRADES, type UpgradeId } from '../config/upgrades';
import { app } from '../platform/app';
import { buyUpgrade, effectText, nextPrice } from '../systems/upgrades';
import { composePortrait } from './hjalte/textur';
import { MenyScene } from './MenyScene';
import { addButton } from './ui/knapp';
import type { MenuItem } from './ui/Meny';
import { drawPanel, UI } from './ui/paneler';
import { addText, type Label } from './ui/text';

/** Efter ett köp går det inte att köpa igen förrän efter så här många millisekunder. */
const BUY_LOCK = 450;
/** Hur ofta figurerna andas, i millisekunder. */
const BREATH = 600;
const PORTRAIT = { x: 116, y: 134 } as const;
const TILE = { w: 112, h: 28, gap: 2, top: 136, columns: [6, 122] } as const;
const number = new Intl.NumberFormat('sv-SE');

export class StallScene extends MenyScene {
  private selected: UpgradeId = 'spira';
  private lockedUntil = 0;
  private portrait!: Phaser.GameObjects.Image;
  private breath: 0 | 1 = 0;
  private gold!: Label;
  private info!: { name: Label; effect: Label; status: Label };

  constructor() {
    super('Stall');
  }

  protected build(): string {
    app().audio.music('stall');
    this.selected = 'spira';
    this.lockedUntil = 0;
    this.add.image(0, 0, 'bakgrund-stall').setOrigin(0);
    addText(this, 8, 4, 'Kungliga stallet', { color: 'guld' });
    this.gold = addText(this, DISPLAY.width - 8, 4, '', { align: 1, color: 'guld' });

    drawPanel(this.add.graphics(), { x: 6, y: 290, w: 228, h: 62 });
    this.info = {
      name: addText(this, 14, 295, '', { color: 'guld' }),
      effect: addText(this, 14, 313, ''),
      status: addText(this, 14, 331, ''),
    };

    this.breath = 0;
    this.portrait = this.add
      .image(PORTRAIT.x, PORTRAIT.y, composePortrait(this, app().save.data.upgrades), 'andas0')
      .setOrigin(0.5, 1);
    const tiles = UPGRADE_IDS.map((id, i) => this.addTile(id, i));
    this.menu.set([
      ...tiles,
      addButton(
        this,
        { x: 6, y: 356, w: 130, h: 34 },
        {
          label: () => this.buyLabel(),
          activate: () => this.buy(),
        },
      ),
      addButton(
        this,
        { x: 142, y: 356, w: 92, h: 34 },
        {
          label: () => 'Kartan',
          activate: () => this.goBack(),
        },
      ),
    ]);
    this.refresh();
    return 'Kungliga stallet';
  }

  override update(): void {
    super.update();
    const breath = Math.floor(this.time.now / BREATH) % 2 === 0 ? 0 : 1;
    if (breath === this.breath) return;
    this.breath = breath;
    this.portrait.setFrame(`andas${breath}`);
  }

  protected override goBack(): void {
    this.scene.start('Karta');
  }

  private addTile(id: UpgradeId, index: number): MenuItem {
    const def = UPGRADES[id];
    const x = TILE.columns[def.owner === 'kungen' ? 0 : 1];
    const y = TILE.top + (index % 5) * (TILE.h + TILE.gap);
    const rect = { x, y, w: TILE.w, h: TILE.h };
    const panel = this.add.graphics();
    const name = addText(this, x + 8, y + 3, def.name);
    return {
      rect,
      selectFirst: true,
      focus: () => {
        if (this.selected === id) return;
        this.selected = id;
        this.refreshInfo();
      },
      activate: () => this.buy(),
      draw: (focused) => {
        const chosen = this.selected === id;
        panel.clear();
        drawPanel(panel, rect, {
          fill: chosen ? UI.panelLight : UI.panel,
          line: focused ? UI.goldLight : chosen ? UI.gold : UI.line,
        });
        this.drawLevel(panel, x + 8, y + 18, app().save.data.upgrades[id]);
        name.set(def.name, chosen ? 'guld' : 'vit');
      },
    };
  }

  private drawLevel(g: Phaser.GameObjects.Graphics, x: number, y: number, level: number): void {
    for (let i = 0; i < MAX_UPGRADE_LEVEL; i++) {
      g.fillStyle(UI.dark).fillRect(x + i * 11, y, 9, 5);
      if (i < level) g.fillStyle(UI.gold).fillRect(x + i * 11 + 1, y + 1, 7, 3);
    }
  }

  private buyLabel(): string {
    const { upgrades } = app().save.data;
    const price = nextPrice(this.selected, upgrades);
    return price === null ? 'Klar' : `Köp ${number.format(price)}`;
  }

  private buy(): void {
    if (this.time.now < this.lockedUntil) return;
    const { save } = app();
    const result = buyUpgrade(save.data, this.selected);
    if (result === 'köpt') {
      this.lockedUntil = this.time.now + BUY_LOCK;
      save.persist();
      const key = composePortrait(this, save.data.upgrades);
      this.portrait.setTexture(key, `andas${this.breath}`);
    }
    app().audio.play(result === 'köpt' ? 'kop' : 'nekad');
    this.refresh();
    if (result === 'för lite guld') this.info.status.set('Du har för lite guld.', 'rod');
  }

  private refresh(): void {
    this.gold.set(`${number.format(app().save.data.gold)} guld`);
    this.refreshInfo();
    this.menu.redraw();
  }

  private refreshInfo(): void {
    const { gold, upgrades } = app().save.data;
    const id = this.selected;
    const def = UPGRADES[id];
    const level = upgrades[id];
    const price = nextPrice(id, upgrades);
    this.info.name.set(`${def.name}  nivå ${level} av ${MAX_UPGRADE_LEVEL}`);
    const now = `${def.label}: ${effectText(id, level)}`;
    if (price === null) {
      this.info.effect.set(now);
      this.info.status.set('Högsta nivån är nådd.', 'gron');
      return;
    }
    this.info.effect.set(`${now} > ${effectText(id, level + 1)}`);
    const missing = price - gold;
    if (missing > 0) this.info.status.set(`Det fattas ${number.format(missing)} guld.`, 'gra');
    else this.info.status.set(`Kostar ${number.format(price)} guld.`, 'vit');
  }
}
