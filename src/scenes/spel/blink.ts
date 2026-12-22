import Phaser from 'phaser';
import { FEEL } from '../../config/feel';

/** Låter en träffad figur lysa vit ett ögonblick. */
export function flashWhenHit(image: Phaser.GameObjects.Image, sinceHit: number): void {
  if (sinceHit < FEEL.hitFlash) image.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
  else if (image.isTinted) image.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
}
