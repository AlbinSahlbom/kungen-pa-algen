import { describe, expect, it } from 'vitest';
import { START } from '../../src/config/balance';
import { BOSS_FIGHT } from '../../src/config/bosses';
import { LEVELS, builtLevel, type BuiltLevel, type LevelContent } from '../../src/config/levels';
import { LEVEL_COUNT } from '../../src/platform/saveData';
import { hasSafePath, levelProblems } from '../../src/systems/levelCheck';
import { buildTimeline } from '../../src/systems/spawn';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };
const built = LEVELS.map(({ id }) => builtLevel(id)).filter((level) => level !== null);

function first(): BuiltLevel {
  const level = builtLevel(1);
  if (!level) throw new Error('Bana 1 saknas.');
  return level;
}

describe('banornas data', () => {
  it('har åtta banor i ordning med stigande guldbonus', () => {
    expect(LEVELS.map((level) => level.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(LEVELS).toHaveLength(LEVEL_COUNT);
    expect(LEVELS.map((level) => level.goldFactor)).toEqual([
      1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75,
    ]);
  });

  it.each(built)('$name är giltig', (level) => {
    expect(levelProblems(level)).toEqual([]);
  });

  it('upptäcker en vägg utan lucka', () => {
    const content: LevelContent = {
      ...first().content,
      obstacles: [{ at: 5, type: 'stock', x: [30, 85, 140, 195, 230] }],
    };
    expect(hasSafePath(content)).toBe(false);
  });

  it('upptäcker luckor som ligger för långt isär', () => {
    const content: LevelContent = {
      ...first().content,
      obstacles: [
        { at: 5, type: 'stock', x: [85, 140, 195, 230] },
        { at: 5.8, type: 'stock', x: [10, 45, 100, 155] },
      ],
    };
    expect(hasSafePath(content)).toBe(false);
  });
});

describe('banmotorn', () => {
  it('skapar allt på tidslinjen och går sedan till bossen', () => {
    const level = first();
    const world = new World(undefined, 1, level);
    let spawned = 0;
    const { addEnemy, addObstacle } = world;
    world.addEnemy = (...args) => (spawned++, addEnemy.apply(world, args));
    world.addObstacle = (...args) => (spawned++, addObstacle.apply(world, args));
    for (let t = 0; t < level.content.seconds + BOSS_FIGHT.introTime + 1; t += 1 / 30) {
      world.player.health = START.health;
      world.update(1 / 30, IDLE);
    }
    expect(spawned).toBe(buildTimeline(level.content).length);
    expect(world.stage).toBe('boss');
    expect(world.boss?.def.name).toBe('Rövarhövdingen');
  });

  /** Hoppar till bossen och låter kungen besegra den direkt. */
  function beatBoss(world: World): void {
    Object.assign(world, { stage: 'bossvarning' });
    const id = world.level?.id;
    for (let t = 0; t < 40 && world.phase === 'spelar' && world.level?.id === id; t += 1 / 30) {
      if (world.boss) {
        world.boss.health = 1;
        world.player.x = world.boss.x;
      }
      if (world.stage !== 'klar') world.player.health = START.health * 0.5;
      world.update(1 / 30, IDLE);
    }
  }

  it('fortsätter till nästa byggda bana och fyller på 30 % hälsa', () => {
    const world = new World(undefined, 1, first());
    beatBoss(world);
    expect(world.level?.id).toBe(2);
    expect(world.stage).toBe('bana');
    expect(world.goldFactor).toBe(1.25);
    expect(world.player.health).toBeCloseTo(START.health * 0.8);
    expect(world.gold).toBeGreaterThan(50);
  });

  it('avslutar rundan med seger efter den sista byggda banan', () => {
    const last = built.at(-1);
    if (!last) throw new Error('Inga banor är byggda.');
    const world = new World(undefined, 1, last);
    beatBoss(world);
    expect(world.takeEvents().map((event) => event.type)).toContain('bossDöd');
    expect(world.won).toBe(true);
  });
});
