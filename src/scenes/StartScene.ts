import Phaser from 'phaser';
import { LEVELS } from '../config/levels';
import { app } from '../platform/app';
import { AssetLoader } from '../platform/loader';
import type { LaddningData } from './LaddningScene';

/** Startar spelet och lever sedan kvar osynligt för att ladda banor i bakgrunden. */
export class StartScene extends Phaser.Scene {
  constructor() {
    super('Start');
  }

  create(): void {
    app().assets = new AssetLoader(this);
    this.scene.launch('Laddning', {
      groups: ['grund', 'bana1'],
      then: { scene: 'Titel' },
    } satisfies LaddningData);
  }
}

/** Hämtar övriga banor i ordning. Det som misslyckas laddas om när spelaren behöver det. */
export function loadOtherLevels(): void {
  for (const { content } of LEVELS) {
    if (content)
      app()
        .assets.load(content.assets)
        .catch(() => undefined);
  }
}
