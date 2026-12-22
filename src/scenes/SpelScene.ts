import Phaser from 'phaser';
import type { AssetGroupId } from '../assets/manifest';
import { MAX_FRAME } from '../config/balance';
import { BOSSES } from '../config/bosses';
import { ITEMS } from '../config/items';
import { builtLevel } from '../config/levels';
import { prepareWorldForTest, shortenForTest } from '../platform/testlage';
import { app } from '../platform/app';
import { applyRound, resultOf } from '../systems/economy';
import { EVENT_SOUNDS } from '../systems/audio';
import type { GameEvent } from '../systems/events';
import { inside } from '../systems/input';
import { unlockAfter } from '../systems/progress';
import { statsFor } from '../systems/upgrades';
import { World } from '../systems/world';
import type { LaddningData } from './LaddningScene';
import type { ResultatData } from './ResultatScene';
import { HjalteVy } from './hjalte/HjalteVy';
import { show } from './sprites';
import { Bakgrund } from './spel/Bakgrund';
import { HornKnapp } from './spel/HornKnapp';
import { flashWhenHit } from './spel/blink';
import { DimVy } from './spel/DimVy';
import { StromVy } from './spel/StromVy';
import { GrytVy } from './spel/GrytVy';
import { BossVy } from './spel/BossVy';
import { Effekter } from './spel/Effekter';
import { Skylt } from './spel/Skylt';
import { enemyFrame, enemyRotation, holeFrame, obstacleFrame } from './spel/rutor';
import { VagVy } from './spel/VagVy';
import { Hud, PAUSE_ZONE } from './spel/Hud';
import { PoolView } from './spel/PoolView';

export interface SpelData {
  level: number;
}

export class SpelScene extends Phaser.Scene {
  private startLevel = 1;
  private world!: World;
  private background!: Bakgrund;
  private hero!: HjalteVy;
  private bossView!: BossVy;
  private splashView!: GrytVy;
  private fogView!: DimVy;
  private flowView!: StromVy;
  private effects!: Effekter;
  private banner!: Skylt;
  private hud!: Hud;
  private horn!: HornKnapp;
  private views: { update(): void }[] = [];

  constructor() {
    super('Spel');
  }

  init({ level }: SpelData): void {
    this.startLevel = level;
  }

  create(): void {
    app().announce('Runda');
    const level = builtLevel(this.startLevel);
    if (!level) throw new Error(`Bana ${this.startLevel} är inte byggd.`);
    this.world = new World(
      statsFor(app().save.data.upgrades),
      Date.now(),
      shortenForTest(level),
      ({ content }) => app().assets.isLoaded(content.assets),
    );
    prepareWorldForTest(this.world);
    this.background = new Bakgrund(this, level.content.assets);
    const { upgrades } = app().save.data;
    this.hero = new HjalteVy(this, upgrades, 40);
    this.views = [
      new PoolView(this, this.world.shots, 42, (image, shot) => {
        show(image, `kastspira/${upgrades.spira}`)
          .setPosition(shot.x, shot.y)
          .setRotation(Math.atan2(shot.vx, -shot.vy));
      }),
      new PoolView(this, this.world.enemyShots, 44, (image, shot) => {
        show(image, shot.sprite)
          .setPosition(shot.x, shot.y)
          .setRotation(shot.upright ? 0 : Math.atan2(shot.vx, -shot.vy));
      }),
      new PoolView(this, this.world.obstacles, 20, (image, obstacle) => {
        show(image, obstacleFrame(obstacle)).setPosition(obstacle.x, Math.round(obstacle.y));
      }),
      new PoolView(this, this.world.mud, 5, (image, mud) => {
        show(image, `gyttja/${mud.size}`).setPosition(mud.x, Math.round(mud.y));
      }),
      new PoolView(this, this.world.holes, 6, (image, hole) => {
        show(image, holeFrame(hole)).setPosition(hole.x, Math.round(hole.y));
      }),
      new PoolView(this, this.world.coins, 25, (image, coin) => {
        show(image, `mynt/${Math.floor(coin.age * 8) % 4}`)
          .setPosition(coin.x, coin.y)
          .setScale(coin.value > 1 ? 1.5 : 1);
      }),
      new PoolView(this, this.world.items, 26, (image, item) => {
        show(image, ITEMS[item.id].sprite).setPosition(item.x, item.y);
      }),
      new PoolView(this, this.world.enemies, 30, (image, enemy) => {
        const shake = enemy.state === 'varnar' ? Math.sin(enemy.timer * 60) : 0;
        flashWhenHit(image, enemy.sinceHit);
        show(image, enemyFrame(enemy))
          .setPosition(enemy.x + shake, enemy.y)
          .setRotation(enemyRotation(enemy));
      }),
      new PoolView(this, this.world.enemies, 60, (image, enemy) => {
        show(image, 'utrop')
          .setPosition(Math.round(enemy.x), Math.round(enemy.y - enemy.halfH - 14))
          .setVisible(enemy.state === 'varnar');
      }),
    ];
    this.bossView = new BossVy(this);
    this.splashView = new GrytVy(this, this.world.splashes);
    this.views.push(new VagVy(this, this.world.enemies));
    this.fogView = new DimVy(this);
    this.flowView = new StromVy(this);
    this.effects = new Effekter(this, () => app().save.data.settings.shake);
    this.banner = new Skylt(this);
    this.hud = new Hud(this);
    const { input } = app();
    this.horn = new HornKnapp(this);
    this.placeHornButton();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (input.hornZone = null));
    input.reset();

    const pause = (): void => this.pause();
    this.game.events.on(Phaser.Core.Events.HIDDEN, pause);
    this.events.on(Phaser.Scenes.Events.RESUME, () => {
      input.reset();
      this.placeHornButton();
      app().announce('Runda');
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.HIDDEN, pause);
      this.events.off(Phaser.Scenes.Events.RESUME);
    });
  }

  override update(_time: number, delta: number): void {
    const input = app().input.poll();
    if (input.pause || (input.tap && inside(PAUSE_ZONE, input.tap))) {
      this.pause();
      return;
    }
    this.world.update(Math.min(delta / 1000, MAX_FRAME), input);
    this.background.update(this.world.scrolled);
    this.hero.update(this.world);
    this.bossView.update(this.world.boss);
    this.splashView.update();
    this.fogView.update(this.world);
    this.flowView.update(this.world, delta / 1000);
    this.hud.update(this.world);
    if (this.world.phase === 'slut') this.endRound();
    if (this.world.waitingFor) this.waitFor(this.world.waitingFor.content.assets);
    this.horn.update(this.world.hornCharge);
    for (const event of this.world.takeEvents()) this.handle(event);
    for (const view of this.views) view.update();
    this.effects.update(this.world, delta / 1000);
    this.banner.update(delta / 1000);
  }

  /** Visar laddningsskärmen om nästa bana inte hann laddas i bakgrunden. */
  private waitFor(assets: AssetGroupId): void {
    this.scene.pause();
    this.scene.launch('Laddning', {
      groups: [assets],
      then: { scene: 'Spel', resume: true },
    } satisfies LaddningData);
  }

  /** Avslutar rundan, vare sig spelaren dog, vann eller gav upp. */
  endRound(): void {
    const { save } = app();
    const result = resultOf(this.world);
    const beaten = applyRound(save.data, result);
    save.persist();
    this.scene.start('Resultat', { result, beaten } satisfies ResultatData);
  }

  /** Knappen byter sida direkt om inställningen ändras i pausen. */
  private placeHornButton(): void {
    this.horn.place(app().save.data.settings.hornSide);
    app().input.hornZone = this.horn.zone;
  }

  private handle(event: GameEvent): void {
    const { audio } = app();
    const sound = EVENT_SOUNDS[event.type];
    if (sound) audio.play(sound);
    this.effects.handle(event);
    if (event.type === 'nyBana' && this.world.level) {
      const { assets, music } = this.world.level.content;
      this.background.use(assets);
      audio.music(music);
      this.banner.show(this.world.level.name, `Bana ${this.world.level.id}`);
    }
    if (event.type === 'bossKommer' && this.world.level) {
      audio.music('boss');
      this.banner.show('Se upp!', `${BOSSES[this.world.level.content.boss].name} kommer`, 'rod');
    }
    if (event.type === 'bossDöd') this.banner.show('Seger!', '');
    if (event.type === 'spelareDöd' || event.type === 'bossDöd') audio.music(null);
    if (event.type === 'bossDöd' && this.world.level) {
      const { id } = this.world.level;
      app().save.update((data) => unlockAfter(data, id));
    }
  }

  private pause(): void {
    if (!this.scene.isActive() || this.world.phase !== 'spelar') return;
    this.scene.pause();
    this.scene.launch('Paus');
  }
}
