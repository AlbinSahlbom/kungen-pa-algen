import type Phaser from 'phaser';

type Draw = (g: Phaser.GameObjects.Graphics) => void;

/** Enkel tillfällig grafik för kärnspelet. Ersätts av riktig grafik i etapp D. */
const ART: Record<string, { w: number; h: number; draw: Draw }> = {
  alg: {
    w: 40,
    h: 56,
    draw: (g) => {
      g.fillStyle(0x8a5a34).fillEllipse(20, 32, 20, 44);
      g.fillStyle(0xe0c89a).fillTriangle(0, 4, 18, 14, 4, 18).fillTriangle(40, 4, 22, 14, 36, 18);
      g.fillStyle(0xc8373f).fillRect(12, 28, 16, 22);
      g.fillStyle(0xf2c14e).fillRect(14, 22, 12, 6);
    },
  },
  spira: {
    w: 7,
    h: 18,
    draw: (g) => {
      g.fillStyle(0xf2c14e).fillRect(3, 4, 1, 14).fillCircle(3.5, 3.5, 3);
    },
  },
  mark: {
    w: 240,
    h: 200,
    draw: (g) => {
      g.fillStyle(0x3d6b3a).fillRect(0, 0, 240, 200);
      g.fillStyle(0x4b7d45);
      for (let i = 0; i < 24; i++) g.fillRect((i * 71) % 236, (i * 47) % 196, 4, 2);
    },
  },
  kant: {
    w: 240,
    h: 160,
    draw: (g) => {
      g.fillStyle(0x1f4030);
      for (let y = 20; y < 160; y += 40) {
        g.fillTriangle(-10, y + 20, 6, y - 20, 22, y + 20);
        g.fillTriangle(218, y + 20, 234, y - 20, 250, y + 20);
      }
    },
  },
  krontak: {
    w: 240,
    h: 400,
    draw: (g) => {
      g.fillStyle(0x0d1a17, 0.25).fillEllipse(30, 90, 90, 60).fillEllipse(210, 290, 110, 70);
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
