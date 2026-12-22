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

function atBoss(levelId = 1): World {
  const world = new World(undefined, 3, builtLevel(levelId));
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

  it('varnar före varje rusning, även när han är arg och rusar flera gånger', () => {
    const world = atBoss();
    const { boss } = world;
    if (!boss) throw new Error('Bossen saknas.');
    boss.health = boss.def.health * 0.3;
    let rushes = 0;
    let warned = 0;
    let before: string = boss.state;
    for (let t = 0; t < 30 && boss.attackIndex < 2; t += 1 / 60) {
      world.player.health = START.health;
      world.update(1 / 60, IDLE);
      if (boss.attackIndex !== 1) continue;
      if (boss.state === 'varnar') warned += 1 / 60;
      if (boss.state === 'anfaller' && before !== 'anfaller') {
        rushes += 1;
        expect(warned).toBeGreaterThanOrEqual(0.6);
        warned = 0;
      }
      before = boss.state;
    }
    expect(rushes).toBe(3);
  });

  it('väntar med sina attacker tills andra fiender är borta', () => {
    const world = atBoss();
    const { boss } = world;
    if (!boss) throw new Error('Bossen saknas.');
    const helper = world.addEnemy('varg', 60);
    for (let t = 0; t < 12; t += 1 / 60) {
      Object.assign(helper, { x: 60, y: 60, state: 'framåt', targetY: 150 });
      world.player.health = START.health;
      world.update(1 / 60, IDLE);
    }
    expect(boss.state).toBe('väntar');
    expect(boss.attackIndex).toBe(0);
  });

  it('lämnar plats för älgen mellan knivarna och tid mellan omgångarna', () => {
    const distance = PLAYER.startY - 60 - 84;
    for (const { attacks } of bosses) {
      for (const attack of attacks) {
        if (attack.type !== 'solfjäder') continue;
        const { projectile } = attack;
        const needed = 2 * (PLAYER.hit.halfW + projectile.halfW);
        const angle = attack.spread / (attack.count[1] - 1);
        const between = 2 * distance * Math.tan((angle * Math.PI) / 360);
        expect(between).toBeGreaterThan(needed + 10);
        // Nästa omgång går i luckorna, så älgen måste hinna flytta sig dit det är fritt.
        const passing = (2 * (PLAYER.hit.halfH + projectile.halfH)) / projectile.speed;
        const sidestep = Math.max(0, needed - between / 2);
        expect(sidestep / START.speed).toBeLessThan(attack.volleyGap - passing);
      }
    }
  });

  it('Myrkäringens grytor är markerade i minst 0,6 sekunder och lämnar fri mark', () => {
    const world = atBoss(2);
    const { boss } = world;
    if (!boss) throw new Error('Bossen saknas.');
    boss.health = boss.def.health * 0.3;
    let most = 0;
    for (let t = 0; t < 12 && boss.attackIndex < 1; t += 1 / 60) {
      world.player.health = START.health;
      world.update(1 / 60, IDLE);
      const marks = world.splashes.items.filter((splash) => splash.active);
      most = Math.max(most, marks.length);
      for (const { flight } of marks) expect(flight).toBeGreaterThanOrEqual(0.6);
      // Någonstans nära älgen ska det alltid finnas en plats utan markering.
      const free = [-50, -25, 0, 25, 50].some((dx) =>
        marks.every(({ x, y, radius }) => {
          const nearX = Math.max(0, Math.abs(x - world.player.x - dx) - PLAYER.hit.halfW);
          const nearY = Math.max(0, Math.abs(y - world.player.y) - PLAYER.hit.halfH);
          return Math.hypot(nearX, nearY) > radius;
        }),
      );
      expect(free).toBe(true);
    }
    expect(most).toBeGreaterThanOrEqual(3);
    expect(world.mud.activeCount).toBeGreaterThan(0);
  });

  it('virveln har luckor som älgen får plats i', () => {
    for (const { attacks, homeY } of bosses) {
      for (const attack of attacks) {
        if (attack.type !== 'virvel') continue;
        const { projectile, turn, every } = attack;
        const distance = PLAYER.startY - 60 - homeY;
        const sideways = distance * ((turn * every * Math.PI) / 180);
        const between = Math.hypot(sideways, projectile.speed * every);
        expect(between).toBeGreaterThan(2 * (PLAYER.hit.halfW + projectile.halfW) + 10);
      }
    }
  });
});
