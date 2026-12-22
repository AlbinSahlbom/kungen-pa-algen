import Phaser from 'phaser';
import { MAX_FRAME } from '../config/balance';
import { app } from '../platform/app';
import { World } from '../systems/world';
import { Bakgrund } from './spel/Bakgrund';
import { PoolView } from './spel/PoolView';
import { createTempArt } from './spel/tempArt';

export class SpelScene extends Phaser.Scene {
  private world!: World;
  private background!: Bakgrund;
  private hero!: Phaser.GameObjects.Image;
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
    ];
    app().input.reset();
  }

  override update(_time: number, delta: number): void {
    const input = app().input.poll();
    this.world.update(Math.min(delta / 1000, MAX_FRAME), input);
    this.background.update(this.world.scrolled);
    this.hero.setPosition(Math.round(this.world.player.x), Math.round(this.world.player.y));
    for (const view of this.views) view.update();
  }
}
