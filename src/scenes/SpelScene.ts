import Phaser from 'phaser';
import { BLINK_RATE, MAX_FRAME } from '../config/balance';
import { ITEMS } from '../config/items';
import { app } from '../platform/app';
import { World } from '../systems/world';
import { Bakgrund } from './spel/Bakgrund';
import { HornKnapp } from './spel/HornKnapp';
import { Hud } from './spel/Hud';
import { PoolView } from './spel/PoolView';
import { createTempArt } from './spel/tempArt';

export class SpelScene extends Phaser.Scene {
  private world!: World;
  private background!: Bakgrund;
  private hero!: Phaser.GameObjects.Image;
  private hud!: Hud;
  private horn!: HornKnapp;
  private nextSpawn = 1;
  private views: { update(): void }[] = [];

  constructor() {
    super('Spel');
  }

  create(): void {
    createTempArt(this);
    this.world = new World();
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
    this.hud = new Hud(this);
    const { input, save } = app();
    this.horn = new HornKnapp(this, save.data.settings.hornSide);
    input.hornZone = this.horn.zone;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (input.hornZone = null));
    input.reset();
  }

  override update(_time: number, delta: number): void {
    const input = app().input.poll();
    this.world.update(Math.min(delta / 1000, MAX_FRAME), input);
    this.background.update(this.world.scrolled);
    this.updateHero();
    this.hud.update(this.world);
    if (this.world.phase === 'slut') this.scene.start('Titel');
    this.horn.update(this.world.hornCharge);
    this.world.takeEvents();
    this.spawnForNow(delta / 1000);
    for (const view of this.views) view.update();
  }

  private updateHero(): void {
    const { player, phase } = this.world;
    const hidden = player.hurtTime > 0 && (player.hurtTime * BLINK_RATE) % 1 > 0.5;
    this.hero
      .setPosition(Math.round(player.x), Math.round(player.y))
      .setAlpha(hidden && phase === 'spelar' ? 0.25 : 1)
      .setAngle(phase === 'spelar' ? 0 : 90);
  }

  /** Enkel påfyllning av fiender tills banmotorn tar över i B-08. */
  private spawnForNow(dt: number): void {
    this.nextSpawn -= dt;
    if (this.nextSpawn > 0) return;
    this.nextSpawn = 1.5;
    const x = 40 + Math.random() * 160;
    if (Math.random() < 0.3) this.world.addObstacle('stock', x);
    else this.world.addEnemy(Math.random() < 0.6 ? 'varg' : 'rovare', x);
  }
}
