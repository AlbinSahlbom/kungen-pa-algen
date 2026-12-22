import { PLAYER, START } from '../config/balance';
import { BOSSES, type BossDef } from '../config/bosses';
import { DISPLAY } from '../config/display';
import { ENEMIES, type EnemyDef } from '../config/enemies';
import type { BuiltLevel, LevelContent } from '../config/levels';
import { OBSTACLES, type ObstacleDef } from '../config/obstacles';
import { buildTimeline } from './spawn';

/** Farliga attacker ska synas minst så här länge i förväg. */
export const MIN_WARNING = 0.6;

/**
 * Kontrollerar att en älg med startfart kan ta sig förbi alla hinder utan hornstöt.
 * Bara en del av farten räknas, så att det finns marginal för reaktionstid.
 */
export function hasSafePath(content: LevelContent, speedPart = 0.6): boolean {
  const { left, right } = PLAYER.area;
  const cell = 2;
  const cells = Math.floor((right - left) / cell) + 1;
  let reachable = Array<boolean>(cells).fill(true);
  const rows = buildTimeline(content)
    .filter((spawn) => spawn.kind === 'hinder')
    .map(({ at, x, id }) => {
      const def: ObstacleDef = OBSTACLES[id];
      const reachY = def.halfH + PLAYER.hit.halfH;
      const arrive = PLAYER.startY + def.halfH + 4;
      return {
        from: at + (arrive - reachY) / content.scrollSpeed,
        to: at + (arrive + reachY) / content.scrollSpeed,
        x,
        half: def.halfW + PLAYER.hit.halfW,
      };
    });
  const dt = cell / (START.speed * speedPart);
  for (let time = 0; time < content.seconds + 10; time += dt) {
    const blocking = rows.filter((row) => row.from <= time && time <= row.to);
    reachable = reachable.map((_, i) => {
      const x = left + i * cell;
      if (blocking.some((row) => Math.abs(row.x - x) < row.half)) return false;
      return Boolean(reachable[i - 1] || reachable[i] || reachable[i + 1]);
    });
    if (!reachable.includes(true)) return false;
  }
  return true;
}

/** Beskriver allt som är fel i en banas data. En tom lista betyder att banan är giltig. */
export function levelProblems(level: BuiltLevel): string[] {
  const { content } = level;
  const problems: string[] = [];
  const expect = (ok: boolean, text: string): void => {
    if (!ok) problems.push(`${level.name}: ${text}`);
  };
  const inside = (x: number): boolean => x >= 0 && x <= DISPLAY.width;

  expect(content.seconds >= 60 && content.seconds <= 180, 'orimlig längd');
  expect(content.scrollSpeed > 0, 'marken måste rulla');
  expect(level.goldFactor >= 1, 'guldbonusen är för låg');
  expect(content.waves.length > 0, 'fiender saknas');
  expect(new Set(content.waves.map((wave) => wave.enemy)).size >= 2, 'färre än två fiendetyper');

  for (const wave of content.waves) {
    const def: EnemyDef | undefined = ENEMIES[wave.enemy];
    expect(def !== undefined, `okänd fiende ${wave.enemy}`);
    expect(wave.count >= 1 && wave.count <= 8, `orimligt antal vid ${wave.at} s`);
    expect(wave.at >= 0 && wave.at < content.seconds, `våg utanför banan vid ${wave.at} s`);
    expect(wave.x === undefined || inside(wave.x), `våg utanför skärmen vid ${wave.at} s`);
    expect((def?.behaviour.windup ?? 0) >= MIN_WARNING, `${wave.enemy} varnar för sent`);
  }
  for (const obstacles of content.obstacles) {
    expect(OBSTACLES[obstacles.type] !== undefined, `okänt hinder ${obstacles.type}`);
    expect(obstacles.at >= 0 && obstacles.at < content.seconds, `hinder vid ${obstacles.at} s`);
    expect(obstacles.x.every(inside), `hinder utanför skärmen vid ${obstacles.at} s`);
  }
  expect(hasSafePath(content), 'ingen säker väg genom hindren');

  const boss: BossDef | undefined = BOSSES[content.boss];
  expect(boss !== undefined, `okänd boss ${content.boss}`);
  for (const attack of boss?.attacks ?? []) {
    expect(attack.windup >= MIN_WARNING, `${attack.type} varnar för sent`);
  }
  return problems;
}
