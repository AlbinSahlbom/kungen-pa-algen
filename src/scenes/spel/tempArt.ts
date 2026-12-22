import type Phaser from 'phaser';

type Draw = (g: Phaser.GameObjects.Graphics) => void;

/** Enkel tillfällig grafik för kärnspelet. Ersätts av riktig grafik i etapp D. */
const ART: Record<string, { w: number; h: number; draw: Draw }> = {
  rovarhovding: {
    w: 48,
    h: 48,
    draw: (g) => {
      g.fillStyle(0x6b2f2a).fillRect(8, 16, 32, 32);
      g.fillStyle(0xe8b98a).fillCircle(24, 14, 11);
      g.fillStyle(0x2a1c18).fillRect(14, 18, 20, 8);
    },
  },
};

export function createTempArt(scene: Phaser.Scene): void {
  for (const [key, { w, h, draw }] of Object.entries(ART)) {
    if (scene.textures.exists(key)) continue;
    const g = scene.make.graphics({}, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }
}
