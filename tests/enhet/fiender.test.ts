import { describe, expect, it } from 'vitest';
import { START } from '../../src/config/balance';
import { ENEMIES, type EnemyDef, type EnemyId } from '../../src/config/enemies';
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
    world.addEnemy('varg', world.player.x);
    run(world, 2.5);
    expect(world.kills).toBe(1);
    expect(world.takeEvents().map((event) => event.type)).toContain('fiendeDöd');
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
