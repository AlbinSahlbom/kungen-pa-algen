import type Phaser from 'phaser';

export type TextColor = 'vit' | 'guld' | 'rod' | 'gra' | 'gron';

const FONT_SIZE = 13;

export interface TextOptions {
  color?: TextColor;
  /** Heltalsförstoring av typsnittet. */
  size?: 1 | 2 | 3;
  /** 0 är vänster, 0.5 mitten och 1 höger. */
  align?: 0 | 0.5 | 1;
  depth?: number;
}

export interface Label {
  readonly object: Phaser.GameObjects.BitmapText;
  set(text: string, color?: TextColor): void;
}

/** All text i spelet skapas här, så att typsnitt och färger är samma överallt. */
export function addText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  { color = 'vit', size = 1, align = 0, depth = 10 }: TextOptions = {},
): Label {
  const object = scene.add
    .bitmapText(x, y, `typsnitt-${color}`, '', FONT_SIZE * size)
    .setDepth(depth);
  const label: Label = {
    object,
    set: (next, nextColor) => {
      if (nextColor) object.setFont(`typsnitt-${nextColor}`, FONT_SIZE * size);
      object.setText(next);
      // Hela pixlar, annars blir bokstäverna ojämna.
      object.setX(Math.round(x - object.width * align));
    },
  };
  label.set(text);
  return label;
}
