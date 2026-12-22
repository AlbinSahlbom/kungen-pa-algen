import type Phaser from 'phaser';
import { DISPLAY } from '../../config/display';
import { FEEL } from '../../config/feel';
import { addText, type Label, type TextColor } from '../ui/text';

/** En kort text mitt på skärmen, till exempel banans namn. */
export class Skylt {
  private readonly title: Label;
  private readonly subtitle: Label;
  private left = 0;

  constructor(scene: Phaser.Scene) {
    const options = { align: 0.5, depth: 102 } as const;
    this.title = addText(scene, DISPLAY.width / 2, 120, '', { ...options, size: 2 });
    this.subtitle = addText(scene, DISPLAY.width / 2, 150, '', options);
    this.show('', '');
    this.left = 0;
  }

  show(title: string, subtitle: string, color: TextColor = 'guld'): void {
    this.title.set(title, color);
    this.subtitle.set(subtitle);
    this.left = FEEL.bannerSeconds;
  }

  update(dt: number): void {
    this.left = Math.max(0, this.left - dt);
    const alpha = Math.min(1, this.left * 3);
    this.title.object.setAlpha(alpha).setVisible(alpha > 0);
    this.subtitle.object.setAlpha(alpha).setVisible(alpha > 0);
  }
}
