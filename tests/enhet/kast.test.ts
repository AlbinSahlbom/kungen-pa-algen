import { describe, expect, it } from 'vitest';
import { START } from '../../src/config/balance';
import { THROW_PATTERNS } from '../../src/config/throwing';
import { startStats } from '../../src/systems/stats';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };

function thrown(world: World, seconds: number): number {
  let count = 0;
  let before = 0;
  for (let t = 0; t < seconds; t += 0.01) {
    world.update(0.01, IDLE);
    const now = world.shots.activeCount;
    count += Math.max(0, now - before);
    before = now;
  }
  return count;
}

describe('kast', () => {
  it('sker automatiskt med rätt takt', () => {
    expect(thrown(new World(), START.throwInterval * 4 + 0.05)).toBe(4);
  });

  it('kastar fler spiror med högre flerkast', () => {
    expect(THROW_PATTERNS.map((pattern) => pattern.spiror.length)).toEqual([1, 2, 3, 3, 4, 5]);
    const world = new World({ ...startStats(), throwPattern: 5 });
    expect(thrown(world, START.throwInterval + 0.02)).toBe(5);
  });

  it('återanvänder projektiler', () => {
    const world = new World();
    for (let i = 0; i < 60 * 60; i++) world.update(1 / 60, IDLE);
    expect(world.shots.items.length).toBeLessThan(8);
  });
});
