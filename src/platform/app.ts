import type Phaser from 'phaser';
import { InputSystem } from '../systems/input';
import { SaveStore } from './saveStore';

/** Tjänster som alla scener delar. */
interface App {
  input: InputSystem;
  save: SaveStore;
  /** Berättar för skärmläsare vilken skärm som visas. */
  announce: (screen: string) => void;
}

let current: App | null = null;

export function startApp(game: Phaser.Game, surface: HTMLElement): void {
  const toGame = (clientX: number, clientY: number) => {
    const box = game.canvas.getBoundingClientRect();
    return {
      x: ((clientX - box.left) / box.width) * game.canvas.width,
      y: ((clientY - box.top) / box.height) * game.canvas.height,
    };
  };
  current = {
    input: new InputSystem({ surface, toGame }),
    save: new SaveStore(),
    announce: (screen) => surface.setAttribute('aria-label', `Kungen på älgen: ${screen}`),
  };
}

export function app(): App {
  if (!current) throw new Error('Spelet är inte startat.');
  return current;
}
