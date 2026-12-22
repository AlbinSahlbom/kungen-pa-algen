import { describe, expect, it } from 'vitest';
import { HORN, PLAYER, START } from '../../src/config/balance';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };
const PRESS = { ...IDLE, horn: true };

function run(world: World, seconds: number): void {
  for (let t = 0; t < seconds; t += 0.01) world.update(0.01, IDLE);
}

describe('hornstöt', () => {
  it('rusar framåt och gör spelaren osårbar hela vägen', () => {
    const world = new World();
    world.update(0.01, PRESS);
    run(world, HORN.duration / 2);
    expect(world.player.hornTime).toBeGreaterThan(0);
    expect(world.player.invulnerable).toBeGreaterThan(world.player.hornTime);
    expect(world.player.y).toBeLessThan(PLAYER.startY - 30);
  });

  it('laddas om på rätt tid', () => {
    const world = new World();
    world.update(0.01, PRESS);
    run(world, START.hornCooldown - 0.5);
    world.update(0.01, PRESS);
    expect(world.player.hornCount).toBe(1);
    expect(world.hornCharge).toBeLessThan(1);
    run(world, 0.6);
    expect(world.hornCharge).toBe(1);
    world.update(0.01, PRESS);
    expect(world.player.hornCount).toBe(2);
  });

  it('godtar ett tryck strax innan den är laddad', () => {
    const world = new World();
    world.update(0.01, PRESS);
    run(world, START.hornCooldown - 0.1);
    world.update(0.01, PRESS);
    run(world, 0.15);
    expect(world.player.hornCount).toBe(2);
  });
});
