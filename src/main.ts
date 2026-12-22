import Phaser from 'phaser';
import { DISPLAY } from './config/display';
import { startApp } from './platform/app';
import { addTestLevel } from './platform/testlage';
import { keepScaled } from './platform/scaling';
import { InstallningarScene } from './scenes/InstallningarScene';
import { KartaScene } from './scenes/KartaScene';
import { LaddningScene } from './scenes/LaddningScene';
import { PausScene } from './scenes/PausScene';
import { ResultatScene } from './scenes/ResultatScene';
import { SpelScene } from './scenes/SpelScene';
import { StallScene } from './scenes/StallScene';
import { StartScene } from './scenes/StartScene';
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
  input: { mouse: false, touch: false, keyboard: false, gamepad: false },
  scene: [
    StartScene,
    LaddningScene,
    TitelScene,
    SpelScene,
    PausScene,
    ResultatScene,
    StallScene,
    KartaScene,
    InstallningarScene,
  ],
});

addTestLevel();
startApp(game, parent);

game.events.once(Phaser.Core.Events.READY, () => {
  keepScaled(parent, (zoom) => game.scale.setZoom(zoom));
});
