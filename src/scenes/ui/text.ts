import type Phaser from 'phaser';

export type TextColor = 'vit' | 'guld' | 'rod' | 'gra' | 'gron';

export const TEXT_COLORS: Record<TextColor, string> = {
  vit: '#f4ead0',
  guld: '#f2c14e',
  rod: '#ff7a68',
  gra: '#9fb0a2',
  gron: '#9be07a',
};

export interface TextOptions {
  color?: TextColor;
  /** Heltalsförstoring av typsnittet. */
  size?: 1 | 2 | 3;
  /** 0 är vänster, 0.5 mitten och 1 höger. */
  align?: 0 | 0.5 | 1;
  depth?: number;
}

export interface Label {
  readonly object: Phaser.GameObjects.Text;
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
    .text(x, y, text, { fontFamily: 'monospace', fontSize: 10 * size, color: TEXT_COLORS[color] })
    .setOrigin(align, 0)
    .setDepth(depth);
  return {
    object,
    set: (next, nextColor) => {
      object.setText(next);
      if (nextColor) object.setColor(TEXT_COLORS[nextColor]);
    },
  };
}
