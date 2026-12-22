import { describe, expect, it } from 'vitest';
import { PLAYER, START } from '../../src/config/balance';
import { BOSSES, BOSS_FIGHT, type BossDef } from '../../src/config/bosses';
import { DISPLAY } from '../../src/config/display';
import { builtLevel } from '../../src/config/levels';
import { OBSTACLES } from '../../src/config/obstacles';
import { rowWithGap } from '../../src/entities/boss';
import { World } from '../../src/systems/world';

const IDLE = { move: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, horn: false };
const bosses: BossDef[] = Object.values(BOSSES);

function atBoss(): World {
  const world = new World(undefined, 3, builtLevel(1));
  world.player.throwIn = 10000;
  world.stage = 'bossvarning';
  world.stageTime = BOSS_FIGHT.introTime;
  world.update(1 / 60, IDLE);
  return world;
}

describe('bossar', () => {
  it.each(bosses)('$name har minst tre olika attacker med varning', ({ attacks }) => {
    expect(new Set(attacks.map((attack) => attack.type)).size).toBeGreaterThanOrEqual(3);
    for (const attack of attacks) expect(attack.windup).toBeGreaterThanOrEqual(0.6);
  });

  it('lämnar alltid en lucka som älgen hinner till', () => {
    const { halfW } = OBSTACLES.stock;
    for (const { attacks } of bosses) {
      for (const attack of attacks) {
        if (attack.type !== 'stockregn') continue;
        for (let gapX = 51; gapX <= DISPLAY.width - 51; gapX += 6) {
          const row = rowWithGap(gapX, attack.gap, halfW);
          const free = row.every((x) => Math.abs(x - gapX) >= halfW + PLAYER.hit.halfW);
          expect(free).toBe(true);
        }
        // Själva stocken och älgen är höga, så hela tiden mellan raderna går inte att använda.
        const speed = attack.rollSpeed + 62;
        const passing = (2 * (PLAYER.hit.halfH + OBSTACLES[attack.obstacle].halfH)) / speed;
        const needed = attack.maxShift - (attack.gap / 2 - PLAYER.hit.halfW) * 2;
        expect(needed / START.speed).toBeLessThan((attack.interval - passing) * 0.8);
      }
    }
  });

  it('går igenom alla sina attacker och kommer tillbaka efter rusningen', () => {
    const world = atBoss();
    const seen = new Set<string>();
    for (let t = 0; t < 30; t += 1 / 60) {
      world.player.health = START.health;
      world.update(1 / 60, IDLE);
      if (world.boss) seen.add(`${world.boss.state}-${world.boss.attackIndex % 3}`);
    }
    expect(seen).toContain('varnar-0');
    expect(seen).toContain('anfaller-1');
    expect(seen).toContain('återvänder-1');
    expect(seen).toContain('anfaller-2');
    expect(world.boss?.y).toBeLessThan(DISPLAY.height);
  });

  it('kan inte skadas på väg in', () => {
    const world = atBoss();
    const { boss } = world;
    if (!boss) throw new Error('Bossen saknas.');
    boss.y = 20;
    world.player.x = boss.x;
    world.player.throwIn = 0;
    world.player.y = 160;
    for (let i = 0; i < 20; i++) world.update(1 / 60, IDLE);
    expect(boss.health).toBe(boss.def.health);
  });

  it('varnar före varje rusning och kallar bara på hjälp efter knivarna när han är arg', () => {
    const world = atBoss();
    const { boss } = world;
    if (!boss) throw new Error('Bossen saknas.');
    boss.health = boss.def.health * 0.3;
    let rushes = 0;
    let warned = 0;
    let before: string = boss.state;
    for (let t = 0; t < 16 && boss.attackIndex < 2; t += 1 / 60) {
      world.player.health = START.health;
      const helpers = world.enemies.activeCount;
      world.update(1 / 60, IDLE);
      if (world.enemies.activeCount > helpers) expect(boss.attackIndex).toBe(1);
      if (boss.attackIndex !== 1) continue;
      if (boss.state === 'varnar') warned += 1 / 60;
      if (boss.state === 'anfaller' && before !== 'anfaller') {
        rushes += 1;
        expect(warned).toBeGreaterThanOrEqual(0.6);
        warned = 0;
      }
      before = boss.state;
    }
    expect(rushes).toBe(2);
  });

  it('medhjälpare ger varken guld eller föremål', () => {
    const world = atBoss();
    for (let i = 0; i < 60; i++) {
      const helper = world.addEnemy('varg', world.player.x);
      helper.health = 1;
      helper.y = world.player.y - 30;
      world.player.hornCooldown = 0;
      world.update(1 / 60, { ...IDLE, horn: true });
      world.update(1 / 60, IDLE);
    }
    expect(world.kills).toBeGreaterThan(5);
    expect(world.coins.activeCount).toBe(0);
    expect(world.items.activeCount).toBe(0);
  });
});
