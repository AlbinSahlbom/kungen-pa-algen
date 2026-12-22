import type Phaser from 'phaser';
import { app } from '../../platform/app';
import type { Rect } from '../../systems/input';
import { addButton } from './knapp';
import type { Meny } from './Meny';

/**
 * Knappen "Ny version finns". Används bara i titeln och på kartan, så att en uppdatering
 * aldrig kan avbryta en runda.
 */
export class NyVersion {
  private shown = false;
  private readonly scene: Phaser.Scene;
  private readonly menu: Meny;
  private readonly rect: Rect;
  private readonly screen: string;

  constructor(scene: Phaser.Scene, menu: Meny, rect: Rect, screen: string) {
    this.scene = scene;
    this.menu = menu;
    this.rect = rect;
    this.screen = screen;
    app().offline.check();
  }

  update(): void {
    const { offline, announce } = app();
    if (this.shown || !offline.updateReady) return;
    this.shown = true;
    this.menu.add(
      addButton(this.scene, this.rect, {
        label: () => 'Ny version finns',
        activate: () => offline.applyUpdate(),
      }),
    );
    announce(`${this.screen}. Ny version finns`);
  }
}
