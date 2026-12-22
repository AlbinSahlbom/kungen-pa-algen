import { describe, expect, it } from 'vitest';
import { PLAYER, START } from '../../src/config/balance';
import { ENEMIES } from '../../src/config/enemies';
import { builtLevel } from '../../src/config/levels';
import { FOG, MUD } from '../../src/config/swamp';
import { spawnMud } from '../../src/entities/mud';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };
const RIGHT = { ...IDLE, move: { x: 1, y: 0 } };

function quiet(level = false): World {
  const world = new World(undefined, 2, level ? builtLevel(2) : null);
  world.player.throwIn = 10000;
  return world;
}

describe('gyttja', () => {
  it('halverar farten och släpper när pölen har passerat', () => {
    const world = quiet();
    world.scrollSpeed = 0;
    spawnMud(world.mud, 'stor', world.player.x, world.player.y + MUD.hoofOffsetY);
    world.update(0.1, RIGHT);
    expect(world.player.x - PLAYER.startX).toBeCloseTo(START.speed * MUD.speedFactor * 0.1);
    expect(world.takeEvents().map((event) => event.type)).toContain('gyttja');
    world.mud.clear();
    const before = world.player.x;
    world.update(0.1, RIGHT);
    expect(world.player.x - before).toBeCloseTo(START.speed * 0.1);
  });

  it('bromsar inte hornstöten', () => {
    const rush = (muddy: boolean): number => {
      const world = quiet();
      world.scrollSpeed = 0;
      if (muddy) spawnMud(world.mud, 'stor', world.player.x, world.player.y + MUD.hoofOffsetY);
      world.update(1 / 60, { ...IDLE, horn: true });
      for (let i = 0; i < 20; i++) world.update(1 / 60, IDLE);
      return world.player.y;
    };
    expect(rush(true)).toBeCloseTo(rush(false));
  });
});

describe('dimma', () => {
  it('kommer och går mjukt enligt banans data', () => {
    const world = quiet(true);
    const at: Record<number, number> = {};
    let last = 0;
    for (let t = 0; t < 45; t += 1 / 30) {
      world.player.health = START.health;
      world.update(1 / 30, IDLE);
      expect(Math.abs(world.fog - last)).toBeLessThanOrEqual(FOG.changePerSecond / 30 + 1e-9);
      last = world.fog;
      at[Math.floor(t)] = world.fog;
    }
    expect(at[10]).toBe(0);
    expect(at[30]).toBeCloseTo(0.75);
    expect(at[44]).toBe(0);
  });

  it('lämnar minst 0,6 sekunder att se det som kommer', () => {
    const fastest = Math.max(
      ENEMIES.nacken.behaviour.projectile.speed,
      ENEMIES.irrbloss.behaviour.chaseSpeed,
    );
    const visible = (FOG.clearRadius - PLAYER.hit.halfH) / fastest;
    expect(visible).toBeGreaterThanOrEqual(0.6);
  });
});

describe('Näcken', () => {
  it('kan varken skada eller skadas under ytan', () => {
    const world = quiet();
    const enemy = world.addEnemy('nacken', world.player.x);
    expect(enemy.state).toBe('gömd');
    enemy.y = world.player.y;
    world.update(1 / 60, { ...IDLE, horn: true });
    expect(enemy.health).toBe(ENEMIES.nacken.health);
    expect(world.player.health).toBe(START.health);
  });

  it('dyker upp på nya platser, spelar och försvinner', () => {
    const world = quiet();
    const enemy = world.addEnemy('nacken', 120);
    const places = new Set<number>();
    for (let t = 0; t < 15 && enemy.active; t += 1 / 60) {
      world.player.health = START.health;
      world.update(1 / 60, IDLE);
      if (enemy.state === 'varnar') places.add(Math.round(enemy.x));
    }
    expect(places.size).toBe(ENEMIES.nacken.behaviour.dives);
    expect(enemy.active).toBe(false);
  });
});

describe('irrbloss', () => {
  it('följer efter spelaren men ger upp', () => {
    const world = quiet();
    const enemy = world.addEnemy('irrbloss', 60);
    world.player.x = 200;
    world.player.y = PLAYER.area.bottom;
    for (let t = 0; t < 4; t += 1 / 60) world.update(1 / 60, IDLE);
    expect(enemy.x).toBeGreaterThan(80);
    world.player.effects.mjodhorn = 100;
    for (let t = 0; t < 14; t += 1 / 60) world.update(1 / 60, IDLE);
    expect(enemy.active).toBe(false);
  });
});
