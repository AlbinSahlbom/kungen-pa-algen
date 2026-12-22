import { describe, expect, it } from 'vitest';
import { PLAYER, START } from '../../src/config/balance';
import { ENEMIES } from '../../src/config/enemies';
import { HOLE, ICE } from '../../src/config/ice';
import { builtLevel } from '../../src/config/levels';
import { dangerZones, warningZones } from '../../src/entities/boss';
import { spawnCrack, spawnHole } from '../../src/entities/holes';
import { World } from '../../src/systems/world';

const STEP = 1 / 60;
const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };
const RIGHT = { ...IDLE, move: { x: 1, y: 0 } };

/** Isbanan utan fiender, hinder och kast, så att bara det som testas händer. */
function ice(): World {
  const world = new World(undefined, 4, builtLevel(4));
  world.player.throwIn = 10000;
  return world;
}

function clear(world: World): void {
  world.enemies.clear();
  world.obstacles.clear();
  world.holes.clear();
}

describe('hal is', () => {
  it('ger älgen fart gradvis och låter den glida vidare en bit', () => {
    const world = ice();
    world.player.x = 60;
    world.update(STEP, RIGHT);
    expect(world.player.slide.x).toBeLessThan(START.speed * 0.1);
    for (let t = 0; t < ICE.secondsToFullSpeed; t += STEP) world.update(STEP, RIGHT);
    expect(world.player.slide.x).toBeCloseTo(START.speed, 0);
    const released = world.player.x;
    for (let t = 0; t < 1; t += STEP) world.update(STEP, IDLE);
    expect(world.player.x - released).toBeGreaterThan(15);
    expect(world.player.x - released).toBeLessThan(35);
    expect(world.player.slide.x).toBe(0);
  });

  it('följer fingret till rätt plats', () => {
    const world = ice();
    const start = world.player.x;
    for (let i = 0; i < 10; i++) world.update(STEP, { ...IDLE, drag: { x: 5, y: 0 } });
    // Fingret kan ligga högst så långt före som älgen orkar följa.
    for (let t = 0; t < 3; t += STEP) {
      clear(world);
      world.update(STEP, IDLE);
    }
    expect(world.player.x - start).toBeGreaterThan(PLAYER.maxDragLag - 3);
    expect(world.player.x - start).toBeLessThan(53);
    expect(Math.abs(world.player.slide.x)).toBeLessThan(2);
  });

  it('håller älgen inom spelytan och är aldrig snabbare än älgen', () => {
    const world = ice();
    for (let t = 0; t < 4; t += STEP) {
      clear(world);
      const x = Math.sin(t * 5);
      world.update(STEP, { ...IDLE, move: { x, y: Math.cos(t * 5) } });
      const { player } = world;
      expect(player.x).toBeGreaterThanOrEqual(PLAYER.area.left);
      expect(player.x).toBeLessThanOrEqual(PLAYER.area.right);
      expect(Math.hypot(player.slide.x, player.slide.y)).toBeLessThanOrEqual(START.speed + 1e-6);
    }
  });

  it('gäller bara på isen', () => {
    const world = new World(undefined, 1, builtLevel(1));
    world.update(STEP, RIGHT);
    expect(world.player.vx).toBeCloseTo(START.speed, 0);
    expect(world.player.slide.x).toBe(0);
  });
});

describe('vakar', () => {
  it('syns som ofarliga sprickor i mer än en sekund innan de når älgen', () => {
    const world = ice();
    clear(world);
    const crack = spawnCrack(world.holes, 'stor', 120);
    let visible = 0;
    let opened = 0;
    while (!crack.open) {
      world.update(STEP, IDLE);
      visible += STEP;
      for (const { type } of world.takeEvents()) if (type === 'isbrott') opened += 1;
      expect(visible).toBeLessThan(5);
    }
    expect(visible).toBeGreaterThan(1);
    expect(opened).toBeLessThanOrEqual(1);
    expect(HOLE.openY + HOLE.sizes.stor.halfH).toBeLessThan(PLAYER.area.top + HOLE.hoofOffsetY);
  });

  it('skadar den som trampar i, men inte bredvid eller under en hornstöt', () => {
    const damageAt = (offset: number, horn = false): number => {
      const world = ice();
      clear(world);
      const { player } = world;
      player.x = 120;
      if (horn) world.update(STEP, { ...IDLE, horn: true });
      spawnHole(world.holes, 'stor', 120 + offset, player.y + HOLE.hoofOffsetY);
      world.update(STEP, IDLE);
      return START.health - player.health;
    };
    expect(damageAt(0)).toBe(START.obstacleDamage);
    expect(damageAt(40)).toBe(0);
    expect(damageAt(0, true)).toBe(0);
  });
});

describe('istrollet', () => {
  it('varnar, glider snett och studsar mot kanterna', () => {
    const world = new World(undefined, 4);
    world.player.throwIn = 10000;
    world.player.x = 40;
    const enemy = world.addEnemy('istroll', 190);
    let warned = 0;
    let turns = 0;
    let last = 0;
    for (let t = 0; t < 12 && enemy.active; t += STEP) {
      world.player.health = START.health;
      world.update(STEP, IDLE);
      if (enemy.state === 'varnar') warned += STEP;
      if (enemy.state !== 'anfaller') continue;
      expect(enemy.x).toBeGreaterThan(10);
      expect(enemy.x).toBeLessThan(230);
      if (last !== 0 && Math.sign(enemy.vx) !== last) turns += 1;
      last = Math.sign(enemy.vx);
    }
    expect(warned).toBeGreaterThanOrEqual(0.6);
    expect(turns).toBeGreaterThanOrEqual(1);
    expect(enemy.active).toBe(false);
  });
});

describe('den arga svanen', () => {
  it('dyker genom platsen där spelaren var och upp på andra sidan', () => {
    const world = new World(undefined, 4);
    world.player.throwIn = 10000;
    const enemy = world.addEnemy('svan', 60);
    let swoops = 0;
    let warned = 0;
    let lowest = 0;
    let before: string = enemy.state;
    for (let t = 0; t < 14 && enemy.active; t += STEP) {
      world.player.health = START.health;
      world.update(STEP, IDLE);
      if (enemy.state === 'varnar') warned += STEP;
      if (enemy.state === 'anfaller' && before !== 'anfaller') {
        expect(warned).toBeGreaterThanOrEqual(0.6);
        warned = 0;
        swoops += 1;
      }
      lowest = Math.max(lowest, enemy.y);
      before = enemy.state;
    }
    expect(swoops).toBe(ENEMIES.svan.behaviour.swoops);
    expect(Math.abs(lowest - world.player.y)).toBeLessThan(4);
    expect(enemy.active).toBe(false);
  });
});

describe('Isdraken', () => {
  it('varnar för strålen, som är långsammare än älgen och alltid lämnar en säker remsa', () => {
    const { left, right } = PLAYER.area;
    for (const startX of [left, 70, 119, 121, 180, right]) {
      for (const health of [1, 0.5]) {
        const world = ice();
        Object.assign(world, { stage: 'bossvarning', stageTime: 10 });
        let warned = 0;
        let beams = 0;
        let last: number | null = null;
        for (let t = 0; t < 20 && (world.boss?.attackIndex ?? 0) === 0; t += STEP) {
          clear(world);
          world.player.health = START.health;
          world.player.x = startX;
          world.update(STEP, IDLE);
          const { boss } = world;
          if (!boss) continue;
          boss.health = boss.def.health * health;
          if (warningZones(boss).length > 0) warned += STEP;
          const [beam] = dangerZones(boss);
          if (!beam) {
            last = null;
            continue;
          }
          if (last === null) {
            expect(warned).toBeGreaterThanOrEqual(0.6);
            warned = 0;
            beams += 1;
          } else {
            expect(Math.abs(beam.x - last) / STEP).toBeLessThan(START.speed * 0.75);
          }
          last = beam.x;
          const need = beam.halfW + PLAYER.hit.halfW;
          const ahead = boss.direction === 1 ? right : left;
          expect(Math.abs(ahead - beam.x)).toBeGreaterThan(need);
        }
        expect(beams).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('istapparna slår upp vakar i isen', () => {
    const world = ice();
    Object.assign(world, { stage: 'bossvarning', stageTime: 10 });
    let holes = 0;
    for (let t = 0; t < 14; t += STEP) {
      world.player.health = START.health;
      world.update(STEP, IDLE);
      const { boss } = world;
      if (boss && boss.attackIndex === 0) boss.attackIndex = 1;
      world.enemies.clear();
      world.holes.each((hole) => (holes = Math.max(holes, hole.open ? 1 : 0)));
    }
    expect(holes).toBe(1);
  });
});
