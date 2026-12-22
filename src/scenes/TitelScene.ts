import Phaser from 'phaser';
import { DISPLAY } from '../config/display';
import { app } from '../platform/app';
import { loadGroup } from '../platform/loader';

export class TitelScene extends Phaser.Scene {
  constructor() {
    super('Titel');
  }

  create(): void {
    void loadGroup(this, 'grund').then(() => {
      this.add.image(DISPLAY.width / 2, DISPLAY.height / 2, 'testbild').setScale(4);
      this.events.on('update', () => {
        const { tap, confirm } = app().input.poll();
        if (!tap && !confirm) return;
        this.sound.play('testljud');
        this.scene.start('Spel');
      });
    });
  }
}
