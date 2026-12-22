import type Phaser from 'phaser';
import type { Rect } from '../../systems/input';
import type { MenuItem } from './Meny';
import { drawPanel, UI } from './paneler';
import { addText } from './text';

export interface ButtonOptions {
  /** Texten kan ändras, till exempel för av och på. */
  label: () => string;
  activate: () => void;
  depth?: number;
}

/** En knapp för menyer. Fokus syns både som färg och som markörer på sidorna. */
export function addButton(
  scene: Phaser.Scene,
  rect: Rect,
  { label, activate, depth = 10 }: ButtonOptions,
): MenuItem {
  const panel = scene.add.graphics().setDepth(depth);
  const textY = rect.y + Math.floor((rect.h - 13) / 2);
  const middle = addText(scene, rect.x + rect.w / 2, textY, '', { align: 0.5, depth: depth + 1 });
  const left = addText(scene, rect.x + 7, textY, '>', { color: 'guld', depth: depth + 1 });
  const right = addText(scene, rect.x + rect.w - 7, textY, '<', {
    color: 'guld',
    align: 1,
    depth: depth + 1,
  });
  return {
    rect,
    activate,
    draw: (focused) => {
      panel.clear();
      drawPanel(panel, rect, {
        fill: focused ? UI.panelLight : UI.panel,
        line: focused ? UI.gold : UI.line,
      });
      middle.set(label(), focused ? 'guld' : 'vit');
      left.object.setVisible(focused);
      right.object.setVisible(focused);
    },
  };
}
