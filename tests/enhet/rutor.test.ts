import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ITEMS } from '../../src/config/items';
import { builtLevel } from '../../src/config/levels';
import { heroFrame } from '../../src/scenes/hjalte/HjalteVy';
import { HERO_FRAMES } from '../../src/scenes/hjalte/lager';
import { bossFrame, enemyFrame, obstacleFrame } from '../../src/scenes/spel/rutor';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };

function framesIn(name: string): string[] {
  const data = JSON.parse(readFileSync(`src/assets/genererat/${name}.json`, 'utf8')) as {
    frames: Record<string, unknown>;
  };
  return Object.keys(data.frames);
}

const known = new Set([...framesIn('grund'), ...framesIn('bana1')]);

describe('bilderna i en hel runda', () => {
  it('finns för allt som kan visas, från start till efter bossens alla attacker', () => {
    const level = builtLevel(1);
    const world = new World(undefined, 5, level);
    const missing = new Set<string>();
    const check = (name: string): void => {
      if (!known.has(name)) missing.add(name);
    };
    const attacks = new Set<string>();
    for (let t = 0; t < 205; t += 1 / 30) {
      world.player.health = 100;
      world.update(1 / 30, { ...IDLE, horn: Math.floor(t * 30) % 200 === 0 });
      world.enemies.each((enemy) => check(enemyFrame(enemy)));
      world.obstacles.each((obstacle) => check(obstacleFrame(obstacle)));
      world.enemyShots.each((shot) => check(shot.sprite));
      if (world.boss) {
        check(bossFrame(world.boss));
        // Lugn första varvet genom attackerna och arg därefter.
        const angry = world.boss.attackIndex >= 3;
        world.boss.health = world.boss.def.health * (angry ? 0.4 : 1);
        attacks.add(`${world.boss.state} ${world.boss.attackIndex % 3}`);
      }
      expect(HERO_FRAMES).toContain(heroFrame(world));
    }
    for (const { sprite } of Object.values(ITEMS)) check(sprite);
    expect([...missing]).toEqual([]);
    expect(attacks).toContain('anfaller 2');
    expect(world.boss?.attackIndex).toBeGreaterThan(5);
  });
});
