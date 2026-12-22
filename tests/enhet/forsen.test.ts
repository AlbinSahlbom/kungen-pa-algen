import { describe, expect, it } from 'vitest';
import { PLAYER, START } from '../../src/config/balance';
import { ENEMIES } from '../../src/config/enemies';
import { builtLevel } from '../../src/config/levels';
import { FLOW } from '../../src/config/river';
import { dangerZones, warningZones } from '../../src/entities/boss';
import { heroLayers } from '../../src/scenes/hjalte/lager';
import { noUpgrades } from '../../src/config/upgrades';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };

function quiet(level = false): World {
  const world = new World(undefined, 4, level ? builtLevel(3) : null);
  world.player.throwIn = 10000;
  return world;
}

describe('strömmen', () => {
  it('drar älgen i sidled, växlar mjukt och är alltid svagare än älgen', () => {
    const world = quiet(true);
    let last = 0;
    let drift = 0;
    let strongest = 0;
    for (let t = 0; t < 118; t += 1 / 30) {
      world.enemies.clear();
      world.obstacles.clear();
      world.player.x = PLAYER.startX;
      world.update(1 / 30, IDLE);
      expect(Math.abs(world.flow - last)).toBeLessThanOrEqual(FLOW.changePerSecond / 30 + 1e-9);
      last = world.flow;
      strongest = Math.max(strongest, Math.abs(world.flow));
      drift += Math.abs(world.player.x - PLAYER.startX);
    }
    expect(drift).toBeGreaterThan(100);
    expect(strongest).toBeLessThan(START.speed * 0.5);
  });

  it('påverkar inte andra banor', () => {
    const world = new World(undefined, 1, builtLevel(1));
    for (let t = 0; t < 10; t += 1 / 30) world.update(1 / 30, IDLE);
    expect(world.flow).toBe(0);
  });

  it('älgen simmar utan ben men med skum', () => {
    const names = heroLayers(noUpgrades(), 'rid0-arm0', true).map((layer) => layer.bild);
    expect(names.some((name) => name.startsWith('hjalte/ben'))).toBe(false);
    expect(names).toContain('hjalte/skum/0');
  });
});

describe('jättegäddan', () => {
  it('hoppar det antal gånger som står i konfigurationen, med varning före varje hopp', () => {
    const world = quiet();
    const enemy = world.addEnemy('gadda', 120);
    let leaps = 0;
    let warned = 0;
    let before: string = enemy.state;
    for (let t = 0; t < 20 && enemy.active; t += 1 / 60) {
      world.player.health = START.health;
      world.update(1 / 60, IDLE);
      if (enemy.state === 'varnar') warned += 1 / 60;
      if (enemy.state === 'anfaller' && before !== 'anfaller') {
        leaps += 1;
        expect(warned).toBeGreaterThanOrEqual(0.6);
        warned = 0;
      }
      before = enemy.state;
    }
    expect(leaps).toBe(ENEMIES.gadda.behaviour.leaps);
    expect(enemy.active).toBe(false);
  });
});

describe('flodtrollet', () => {
  it('kastar stenar mot markerade platser utan att lämna gyttja', () => {
    const world = quiet();
    world.addEnemy('flodtroll', 120);
    let marked = 0;
    for (let t = 0; t < 14; t += 1 / 60) {
      world.player.health = START.health;
      world.update(1 / 60, IDLE);
      marked = Math.max(marked, world.splashes.activeCount);
    }
    expect(marked).toBeGreaterThan(0);
    expect(world.mud.activeCount).toBe(0);
  });
});

describe('Sjöormen', () => {
  it('markerar svepet i god tid och lämnar alltid plats ovanför, under eller mellan', () => {
    const { top, bottom } = PLAYER.area;
    for (const startY of [top, 230, 300, bottom]) {
      const world = quiet(true);
      Object.assign(world, { stage: 'bossvarning', stageTime: 10 });
      let warned = 0;
      let sweeps = 0;
      for (let t = 0; t < 14; t += 1 / 60) {
        world.enemies.clear();
        world.player.health = START.health;
        world.player.y = startY;
        world.update(1 / 60, IDLE);
        const { boss } = world;
        if (!boss || boss.attackIndex > 0) continue;
        boss.health = boss.def.health * 0.5;
        const marks = warningZones(boss);
        if (marks.length > 0) warned += 1 / 60;
        const zones = dangerZones(boss);
        if (zones.length === 0) continue;
        if (warned > 0) sweeps += 1;
        expect(warned === 0 || warned >= 0.6).toBe(true);
        warned = 0;
        let nearest = Infinity;
        for (let y = top; y <= bottom; y += 2) {
          const free = zones.every((zone) => Math.abs(zone.y - y) >= zone.halfH + PLAYER.hit.halfH);
          if (free) nearest = Math.min(nearest, Math.abs(y - startY));
        }
        // Älgen ska hinna till en fri plats under varningen.
        expect(nearest / START.speed).toBeLessThan(0.6);
      }
      expect(sweeps).toBeGreaterThanOrEqual(2);
    }
  });
});
