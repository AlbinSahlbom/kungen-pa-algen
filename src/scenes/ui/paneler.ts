import type Phaser from 'phaser';
import type { Rect } from '../../systems/input';

export const UI = {
  dark: 0x0d1a17,
  panel: 0x1b322b,
  panelLight: 0x2a4a3f,
  line: 0x4f7463,
  gold: 0xf2c14e,
  goldLight: 0xfbe8a0,
  goldDark: 0x8a5a1e,
  red: 0xd8464f,
} as const;

interface PanelStyle {
  fill?: number;
  line?: number;
  alpha?: number;
}

/** En ram i pixelstil med avskurna hörn. */
export function drawPanel(
  g: Phaser.GameObjects.Graphics,
  { x, y, w, h }: Rect,
  { fill = UI.panel, line = UI.line, alpha = 1 }: PanelStyle = {},
): void {
  g.fillStyle(UI.dark, alpha)
    .fillRect(x + 1, y, w - 2, h)
    .fillRect(x, y + 1, w, h - 2);
  g.fillStyle(line, alpha)
    .fillRect(x + 2, y + 1, w - 4, h - 2)
    .fillRect(x + 1, y + 2, w - 2, h - 4);
  g.fillStyle(fill, alpha).fillRect(x + 2, y + 2, w - 4, h - 4);
}
