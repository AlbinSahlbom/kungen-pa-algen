import Phaser from 'phaser';
import { DISPLAY } from './config/display';
import { keepScaled } from './platform/scaling';
import { TitelScene } from './scenes/TitelScene';

const parent = document.getElementById('spel');
if (!parent) throw new Error('Elementet #spel saknas i sidan.');

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent,
  width: DISPLAY.width,
  height: DISPLAY.height,
  backgroundColor: DISPLAY.background,
  pixelArt: true,
  roundPixels: true,
  banner: false,
  scale: { mode: Phaser.Scale.NONE },
  scene: [TitelScene],
});

game.events.once(Phaser.Core.Events.READY, () => {
  keepScaled(parent, (zoom) => game.scale.setZoom(zoom));
});
