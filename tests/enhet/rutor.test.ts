import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ITEMS } from '../../src/config/items';
import { LEVELS, builtLevel } from '../../src/config/levels';
import { heroFrame } from '../../src/scenes/hjalte/HjalteVy';
import { HERO_FRAMES } from '../../src/scenes/hjalte/lager';
import { bossFrame, enemyFrame, holeFrame, obstacleFrame } from '../../src/scenes/spel/rutor';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };

function framesIn(name: string): string[] {
  const data = JSON.parse(readFileSync(`src/assets/genererat/${name}.json`, 'utf8')) as {
    frames: Record<string, unknown>;
  };
  return Object.keys(data.frames);
}

const levels = LEVELS.flatMap(({ id }) => builtLevel(id) ?? []);

describe('bilderna i en hel runda', () => {
  it.each(levels)('finns för allt som kan visas i $name, även när bossen är arg', (level) => {
    // Banor får bara använda sitt eget ark och det gemensamma.
    const known = new Set([...framesIn('grund'), ...framesIn(level.content.assets)]);
    const world = new World(undefined, 5, level);
    const missing = new Set<string>();
    const check = (name: string): void => {
      if (!known.has(name)) missing.add(name);
    };
    const attacks = new Set<string>();
    for (let t = 0; t < 215; t += 1 / 30) {
      world.player.health = 100;
      world.update(1 / 30, { ...IDLE, horn: Math.floor(t * 30) % 200 === 0 });
      world.enemies.each((enemy) => check(enemyFrame(enemy)));
      world.obstacles.each((obstacle) => check(obstacleFrame(obstacle)));
      world.mud.each((mud) => check(`gyttja/${mud.size}`));
      world.holes.each((hole) => check(holeFrame(hole)));
      world.splashes.each((splash) => check(splash.sprite));
      world.enemyShots.each((shot) => check(shot.sprite));
      if (world.boss) {
        check(bossFrame(world.boss));
        for (const attack of world.boss.def.attacks) {
          if (attack.type === 'svep') check(attack.sprite);
          if (attack.type === 'stråle') [0, 1].forEach((i) => check(`${attack.sprite}/${i}`));
        }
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
