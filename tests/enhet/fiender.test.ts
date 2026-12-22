import { describe, expect, it } from 'vitest';
import { START } from '../../src/config/balance';
import { ENEMIES, type EnemyDef, type EnemyId } from '../../src/config/enemies';
import { startStats } from '../../src/systems/stats';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };
const ids = Object.keys(ENEMIES) as EnemyId[];

function run(world: World, seconds: number, check?: () => void): void {
  for (let t = 0; t < seconds; t += 1 / 60) {
    world.update(1 / 60, IDLE);
    check?.();
  }
}

describe('fiender', () => {
  it.each(ids)('%s varnar minst 0,6 sekunder innan den anfaller', (id) => {
    const def: EnemyDef = ENEMIES[id];
    expect(def.behaviour.windup).toBeGreaterThanOrEqual(0.6);
  });

  it.each(ids)('%s kommer in, anfaller och lämnar skärmen', (id) => {
    const world = new World();
    world.player.throwIn = 1000;
    const enemy = world.addEnemy(id, 60);
    const states = new Set<string>();
    run(world, 20, () => states.add(enemy.state));
    expect(states).toContain('varnar');
    expect(enemy.active).toBe(false);
  });

  it('dör av spiror och räknas', () => {
    const world = new World();
    const enemy = world.addEnemy('varg', world.player.x);
    run(world, 4, () => (world.player.x = enemy.x));
    expect(world.kills).toBe(1);
    expect(world.takeEvents().map((event) => event.type)).toContain('fiendeDöd');
  });

  it.each(ids)('%s kan inte skjutas innan den har börjat agera', (id) => {
    const world = new World({ ...startStats(), spiraDamage: 1, throwInterval: 0.02 });
    const enemy = world.addEnemy(id, world.player.x);
    let entering = 0;
    while (enemy.active && ['framåt', 'gömd'].includes(enemy.state)) {
      expect(enemy.health).toBe(ENEMIES[id].health);
      world.player.x = enemy.x;
      world.update(1 / 60, IDLE);
      entering += 1 / 60;
    }
    expect(enemy.active).toBe(true);
    expect(enemy.state).not.toBe('lämnar');
    // Den ska inte heller vara otillgänglig länge.
    expect(entering).toBeLessThan(1.1);
  });

  it.each(['varg', 'rovare', 'irrbloss'] as const)('%s väjer undan från spelaren', (id) => {
    const world = new World();
    world.player.throwIn = 1000;
    const enemy = world.addEnemy(id, 110);
    while (enemy.state !== 'varnar') world.update(1 / 60, IDLE);
    const before = Math.abs(enemy.x - world.player.x);
    run(world, 0.4);
    expect(Math.abs(enemy.x - world.player.x)).toBeGreaterThan(before + 8);
  });

  it('skadas högst en gång per hornstöt', () => {
    const world = new World();
    world.player.throwIn = 1000;
    const enemy = world.addEnemy('rovare', world.player.x);
    enemy.health = 200;
    enemy.y = world.player.y - 40;
    world.update(1 / 60, { ...IDLE, horn: true });
    run(world, 0.3);
    expect(enemy.health).toBe(200 - START.hornDamage);
  });
});

describe('hinder', () => {
  it('krossas av hornstöt men inte av spiror', () => {
    const world = new World();
    const stock = world.addObstacle('stock', world.player.x);
    stock.y = 200;
    run(world, 0.6);
    expect(stock.active).toBe(true);
    world.update(1 / 60, { ...IDLE, horn: true });
    run(world, 0.4);
    expect(stock.active).toBe(false);
  });
});
