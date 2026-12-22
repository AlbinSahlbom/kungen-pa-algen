import { describe, expect, it } from 'vitest';
import { START } from '../../src/config/balance';
import { ITEM_EFFECT } from '../../src/config/items';
import { splitCoins } from '../../src/entities/pickups';
import { startStats } from '../../src/systems/stats';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };

function run(world: World, seconds: number): void {
  for (let t = 0; t < seconds; t += 1 / 60) world.update(1 / 60, IDLE);
}

function coin(world: World, x: number, y: number, value = 1): void {
  Object.assign(world.coins.take(), { x, y, vx: 0, vy: 0, value, pulled: false, age: 0 });
}

describe('mynt', () => {
  it('dras till spelaren inom räckvidden men inte utanför', () => {
    const collected = (pickupRange: number): number => {
      const world = new World({ ...startStats(), pickupRange });
      coin(world, world.player.x + 50, world.player.y);
      run(world, 1);
      return world.gold;
    };
    expect(collected(START.pickupRange)).toBe(0);
    expect(collected(60)).toBe(1);
  });

  it('påverkas av banan, skattkistan och guldäpplet', () => {
    const world = new World({ ...startStats(), goldFactor: 1.3 });
    world.goldFactor = 1.25;
    world.useItem('guldapple');
    coin(world, world.player.x, world.player.y, 5);
    run(world, 0.1);
    expect(world.gold).toBeCloseTo(5 * 1.3 * 1.25 * 2);
  });

  it('summan behålls när guld delas i mynt', () => {
    for (const amount of [0, 1, 4, 5, 13, 40]) {
      expect(splitCoins(amount).reduce((sum, value) => sum + value, 0)).toBe(amount);
    }
  });
});

describe('föremål', () => {
  it('hjärtat läker men aldrig över max', () => {
    const world = new World();
    world.player.health = 50;
    world.useItem('hjarta');
    expect(world.player.health).toBe(50 + ITEM_EFFECT.heartHealth);
    world.player.health = START.health - 5;
    world.useItem('hjarta');
    expect(world.player.health).toBe(START.health);
  });

  it('kantarellen dubblar kasthastigheten i 8 sekunder', () => {
    const throwsIn = (world: World, seconds: number): number => {
      world.takeEvents();
      run(world, seconds);
      return world.takeEvents().filter((event) => event.type === 'kast').length;
    };
    const world = new World();
    const normal = throwsIn(world, 7.5);
    world.useItem('kantarell');
    const boosted = throwsIn(world, 7.5);
    expect(Math.abs(boosted - normal * 2)).toBeLessThanOrEqual(2);
    run(world, 0.6);
    expect(world.player.effects.kantarell).toBe(0);
  });

  it('mjödhornet gör spelaren osårbar i 5 sekunder', () => {
    const world = new World();
    world.useItem('mjodhorn');
    run(world, 4.9);
    world.hurtPlayer(20);
    expect(world.player.health).toBe(START.health);
    run(world, 0.2);
    world.hurtPlayer(20);
    expect(world.player.health).toBe(START.health - 20);
  });
});
