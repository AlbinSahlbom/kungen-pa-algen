import { describe, expect, it } from 'vitest';
import { DEATH_TIME, PLAYER, START } from '../../src/config/balance';
import { startStats } from '../../src/systems/stats';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };

function quietWorld(stats = startStats()): World {
  const world = new World(stats);
  world.player.throwIn = 1000;
  return world;
}

function run(world: World, seconds: number): void {
  for (let t = 0; t < seconds; t += 1 / 60) world.update(1 / 60, IDLE);
}

describe('hälsa och skada', () => {
  it('fienden skadar en gång och sedan är spelaren osårbar en stund', () => {
    const world = quietWorld();
    const enemy = world.addEnemy('rovare', world.player.x);
    enemy.y = world.player.y;
    enemy.vy = 0;
    enemy.state = 'väntar';
    enemy.timer = 1000;
    run(world, START.invulnerableAfterHit - 0.1);
    expect(world.player.health).toBe(START.health - START.enemyDamage);
    expect(world.player.hurtTime).toBeGreaterThan(0);
    run(world, 0.2);
    expect(world.player.health).toBe(START.health - 2 * START.enemyDamage);
  });

  it('pälsen minskar skadan från hinder', () => {
    const world = quietWorld({ ...startStats(), obstacleDamageFactor: 0.4 });
    world.addObstacle('stock', world.player.x).y = world.player.y;
    world.update(1 / 60, IDLE);
    expect(world.player.health).toBeCloseTo(START.health - START.obstacleDamage * 0.4);
  });

  it('träffområdet är mindre än figuren', () => {
    expect(PLAYER.hit.halfW * 2).toBeLessThan(40);
    expect(PLAYER.hit.halfH * 2).toBeLessThan(56);
  });

  it('rundan tar slut när hälsan är slut', () => {
    const world = quietWorld();
    world.player.health = 1;
    world.hurtPlayer(START.enemyDamage);
    expect(world.player.health).toBe(0);
    expect(world.phase).toBe('dör');
    run(world, DEATH_TIME + 0.1);
    expect(world.phase).toBe('slut');
  });

  it('hornstöten skyddar mot allt', () => {
    const world = quietWorld();
    world.update(1 / 60, { ...IDLE, horn: true });
    world.hurtPlayer(50);
    expect(world.player.health).toBe(START.health);
  });
});
