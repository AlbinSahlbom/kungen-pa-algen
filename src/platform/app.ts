import type Phaser from 'phaser';
import { AudioSystem } from '../systems/audio';
import { InputSystem } from '../systems/input';
import type { AssetLoader } from './loader';
import { OfflineGame } from './pwa';
import { SaveStore } from './saveStore';

/** Tjänster som alla scener delar. */
interface App {
  input: InputSystem;
  save: SaveStore;
  audio: AudioSystem;
  offline: OfflineGame;
  /** Skapas av StartScene, eftersom Phasers laddare hör till en scen. */
  assets: AssetLoader;
  /** Berättar för skärmläsare vilken skärm som visas. */
  announce: (screen: string) => void;
}

type StartedApp = Omit<App, 'assets'> & Partial<Pick<App, 'assets'>>;
let current: StartedApp | null = null;

export function startApp(game: Phaser.Game, surface: HTMLElement): void {
  const toGame = (clientX: number, clientY: number) => {
    const box = game.canvas.getBoundingClientRect();
    return {
      x: ((clientX - box.left) / box.width) * game.canvas.width,
      y: ((clientY - box.top) / box.height) * game.canvas.height,
    };
  };
  const save = new SaveStore();
  current = {
    input: new InputSystem({ surface, toGame }),
    save,
    offline: new OfflineGame(),
    audio: new AudioSystem(game, () => save.data.settings),
    announce: (screen) => surface.setAttribute('aria-label', `Kungen på älgen: ${screen}`),
  };
}

export function app(): App {
  if (!current) throw new Error('Spelet är inte startat.');
  return current as App;
}
