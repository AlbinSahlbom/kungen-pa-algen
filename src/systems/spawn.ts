import { DISPLAY } from '../config/display';
import type { EnemyId } from '../config/enemies';
import type { HoleSize } from '../config/ice';
import type { LevelContent, WaveDef } from '../config/levels';
import type { ObstacleId } from '../config/obstacles';
import type { MudSize } from '../config/swamp';

/** Avstånd i sidled mellan fiender i samma formation, och tid mellan dem som kommer efter varandra. */
const SPACING = 44;
const DELAY = 0.7;
const V_DELAY = 0.35;
export const SPAWN_EDGE = 34;

export type Spawn = { at: number; x: number } & (
  | { kind: 'fiende'; id: EnemyId }
  | { kind: 'hinder'; id: ObstacleId }
  | { kind: 'gyttja'; id: MudSize }
  | { kind: 'vak'; id: HoleSize }
);

/** Räknar ut var och när varje fiende i en våg kommer. */
export function expandWave({ at, enemy, count, formation, x }: WaveDef): Spawn[] {
  const width = DISPLAY.width - SPAWN_EDGE * 2;
  const center = x ?? DISPLAY.width / 2;
  const spacing = Math.min(SPACING, count > 1 ? width / (count - 1) : SPACING);
  return Array.from({ length: count }, (_, i) => {
    const middle = (count - 1) / 2;
    let spawnX = center;
    let delay = 0;
    if (formation === 'rad' || formation === 'v') spawnX += (i - middle) * spacing;
    if (formation === 'v') delay = Math.abs(i - middle) * V_DELAY;
    if (formation === 'kolumn') delay = i * DELAY;
    if (formation === 'sidor') {
      delay = i * DELAY;
      spawnX = i % 2 === 0 ? SPAWN_EDGE + 16 : DISPLAY.width - SPAWN_EDGE - 16;
    }
    spawnX = Math.min(DISPLAY.width - SPAWN_EDGE, Math.max(SPAWN_EDGE, spawnX));
    return { kind: 'fiende', id: enemy, at: at + delay, x: spawnX };
  });
}

/** Gör om banans data till en tidslinje. */
export function buildTimeline(content: LevelContent): Spawn[] {
  const enemies = content.waves.flatMap(expandWave);
  const obstacles = content.obstacles.flatMap(({ at, type, x }) =>
    x.map((value): Spawn => ({ kind: 'hinder', id: type, at, x: value })),
  );
  const { mechanic } = content;
  const mud =
    mechanic.type === 'myr'
      ? mechanic.mud.map(({ at, x, size }): Spawn => ({ kind: 'gyttja', id: size, at, x }))
      : [];
  const holes =
    mechanic.type === 'is'
      ? mechanic.holes.map(({ at, x, size }): Spawn => ({ kind: 'vak', id: size, at, x }))
      : [];
  return [...enemies, ...obstacles, ...mud, ...holes].sort((a, b) => a.at - b.at);
}

export class Spawner {
  private readonly timeline: Spawn[];
  private next = 0;

  constructor(content: LevelContent) {
    this.timeline = buildTimeline(content);
  }

  /** Ger allt som ska dyka upp fram till den här tiden. */
  until(time: number): Spawn[] {
    const start = this.next;
    while ((this.timeline[this.next]?.at ?? Infinity) <= time) this.next += 1;
    return this.timeline.slice(start, this.next);
  }

  get done(): boolean {
    return this.next >= this.timeline.length;
  }
}
