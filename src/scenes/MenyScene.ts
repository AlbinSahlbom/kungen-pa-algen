import Phaser from 'phaser';
import { app } from '../platform/app';
import { Meny } from './ui/Meny';

/** Grund för alla scener som bara består av en meny. */
export abstract class MenyScene extends Phaser.Scene {
  protected menu = new Meny();

  /** Bygger scenen och ger namnet som skärmläsare får höra. */
  protected abstract build(): string;

  /** Tillbaka-knappen, om scenen har någon. */
  protected goBack(): void {
    // De flesta scener har ingenting att backa till.
  }

  create(): void {
    this.menu = new Meny();
    app().input.reset();
    app().announce(this.build());
  }

  override update(): void {
    const input = app().input.poll();
    if (input.back && !input.confirm) this.goBack();
    else this.menu.update(input);
  }
}
