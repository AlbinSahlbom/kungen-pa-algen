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
  varg: {
    w: 20,
    h: 28,
    draw: (g) => {
      g.fillStyle(0x7d8590).fillEllipse(10, 14, 14, 26);
      g.fillStyle(0xf2c14e).fillRect(6, 20, 2, 2).fillRect(12, 20, 2, 2);
    },
  },
  rovare: {
    w: 20,
    h: 26,
    draw: (g) => {
      g.fillStyle(0x4a5a2e).fillRect(3, 8, 14, 18);
      g.fillStyle(0xe8b98a).fillCircle(10, 7, 6);
    },
  },
  rovarhovding: {
    w: 48,
    h: 48,
    draw: (g) => {
      g.fillStyle(0x6b2f2a).fillRect(8, 16, 32, 32);
      g.fillStyle(0xe8b98a).fillCircle(24, 14, 11);
      g.fillStyle(0x2a1c18).fillRect(14, 18, 20, 8);
    },
  },
  kniv: { w: 5, h: 10, draw: (g) => g.fillStyle(0xe6ecf0).fillTriangle(0, 10, 5, 10, 2.5, 0) },
  stock: {
    w: 60,
    h: 14,
    draw: (g) => {
      g.fillStyle(0x7a4f2c).fillRect(0, 0, 60, 14);
      g.fillStyle(0xd8b27a).fillEllipse(4, 7, 8, 14);
    },
  },
  mynt: { w: 8, h: 8, draw: (g) => g.fillStyle(0xf2c14e).fillCircle(4, 4, 4) },
  hjarta: { w: 16, h: 16, draw: (g) => g.fillStyle(0xd8464f).fillCircle(8, 8, 7) },
  kantarell: { w: 16, h: 16, draw: (g) => g.fillStyle(0xf0a030).fillTriangle(0, 2, 16, 2, 8, 16) },
  mjodhorn: { w: 16, h: 16, draw: (g) => g.fillStyle(0xe6d2a8).fillTriangle(1, 1, 15, 4, 4, 15) },
  guldapple: { w: 16, h: 16, draw: (g) => g.fillStyle(0xffe070).fillCircle(8, 9, 7) },
  stubbe: { w: 20, h: 18, draw: (g) => g.fillStyle(0xb98a55).fillEllipse(10, 9, 20, 18) },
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
