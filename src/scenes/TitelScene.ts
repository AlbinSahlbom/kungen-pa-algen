import Phaser from 'phaser';
import { DISPLAY } from '../config/display';
import { loadGroup } from '../platform/loader';

export class TitelScene extends Phaser.Scene {
  constructor() {
    super('Titel');
  }

  create(): void {
    void loadGroup(this, 'grund').then(() => {
      this.add.image(DISPLAY.width / 2, DISPLAY.height / 2, 'testbild').setScale(4);
      this.input.on('pointerdown', () => this.sound.play('testljud'));
    });
  }
}
