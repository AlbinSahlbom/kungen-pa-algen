import Phaser from 'phaser';
import { BLINK_RATE, MAX_FRAME } from '../config/balance';
import { ITEMS } from '../config/items';
import { builtLevel } from '../config/levels';
import { app } from '../platform/app';
import { applyRound, resultOf } from '../systems/economy';
import type { GameEvent } from '../systems/events';
import { inside } from '../systems/input';
import { unlockAfter } from '../systems/progress';
import { statsFor } from '../systems/upgrades';
import { World } from '../systems/world';
import type { ResultatData } from './ResultatScene';
import { Bakgrund } from './spel/Bakgrund';
import { HornKnapp } from './spel/HornKnapp';
import { Hud, PAUSE_ZONE } from './spel/Hud';
import { PoolView } from './spel/PoolView';
import { createTempArt } from './spel/tempArt';

export interface SpelData {
  level: number;
}

export class SpelScene extends Phaser.Scene {
  private startLevel = 1;
  private world!: World;
  private background!: Bakgrund;
  private hero!: Phaser.GameObjects.Image;
  private bossImage!: Phaser.GameObjects.Image;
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
    createTempArt(this);
    app().announce('Runda');
    this.world = new World(
      statsFor(app().save.data.upgrades),
      Date.now(),
      builtLevel(this.startLevel),
    );
    this.background = new Bakgrund(this);
    this.hero = this.add.image(0, 0, 'alg').setDepth(40);
    this.views = [
      new PoolView(this, this.world.shots, 42, (image, shot) => {
        image
          .setTexture(shot.sprite)
          .setPosition(shot.x, shot.y)
          .setRotation(Math.atan2(shot.vx, -shot.vy));
      }),
      new PoolView(this, this.world.enemyShots, 44, (image, shot) => {
        image
          .setTexture(shot.sprite)
          .setPosition(shot.x, shot.y)
          .setRotation(Math.atan2(shot.vx, -shot.vy));
      }),
      new PoolView(this, this.world.obstacles, 20, (image, obstacle) => {
        image.setTexture(obstacle.def.sprite).setPosition(obstacle.x, Math.round(obstacle.y));
      }),
      new PoolView(this, this.world.coins, 25, (image, coin) => {
        image
          .setTexture('mynt')
          .setPosition(coin.x, coin.y)
          .setScale(coin.value > 1 ? 1.5 : 1);
      }),
      new PoolView(this, this.world.items, 26, (image, item) => {
        image.setTexture(ITEMS[item.id].sprite).setPosition(item.x, item.y);
      }),
      new PoolView(this, this.world.enemies, 30, (image, enemy) => {
        const shake = enemy.state === 'varnar' ? Math.sin(enemy.timer * 60) : 0;
        image.setTexture(enemy.def.sprite).setPosition(enemy.x + shake, enemy.y);
      }),
    ];
    this.bossImage = this.add.image(0, 0, '__DEFAULT').setDepth(35).setVisible(false);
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
    this.updateHero();
    this.updateBossImage();
    this.hud.update(this.world);
    if (this.world.phase === 'slut') this.endRound();
    this.horn.update(this.world.hornCharge);
    for (const event of this.world.takeEvents()) this.handle(event);
    for (const view of this.views) view.update();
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

  private updateBossImage(): void {
    const { boss } = this.world;
    this.bossImage.setVisible(boss !== null);
    if (boss) this.bossImage.setTexture(boss.def.sprite).setPosition(boss.x, boss.y);
  }

  private updateHero(): void {
    const { player, phase } = this.world;
    const hidden = player.hurtTime > 0 && (player.hurtTime * BLINK_RATE) % 1 > 0.5;
    this.hero
      .setPosition(Math.round(player.x), Math.round(player.y))
      .setAlpha(hidden && phase === 'spelar' ? 0.25 : 1)
      .setAngle(phase === 'spelar' ? 0 : 90);
  }
}
