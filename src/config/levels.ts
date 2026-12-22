import type { AssetGroupId } from '../assets/manifest';
import type { MusicId } from './audio';
import type { BossId } from './bosses';
import type { EnemyId } from './enemies';
import type { ObstacleId } from './obstacles';

/**
 * `rad`: bredvid varandra, `v`: som en plog med spetsen först,
 * `kolumn`: efter varandra, `sidor`: växelvis från vänster och höger.
 */
export type Formation = 'rad' | 'v' | 'kolumn' | 'sidor';

export interface WaveDef {
  /** Sekunder från banans början. */
  at: number;
  enemy: EnemyId;
  count: number;
  formation: Formation;
  /** Formationens mitt i sidled. Mitten av banan om inget anges. */
  x?: number;
}

export interface ObstacleRow {
  at: number;
  type: ObstacleId;
  /** Mittpunkten i sidled för varje hinder i raden. */
  x: readonly number[];
}

export type Mechanic = { type: 'stockar' };

export interface LevelContent {
  assets: AssetGroupId;
  music: MusicId;
  /** Banans längd i sekunder, innan bossen. */
  seconds: number;
  /** Markens fart i pixlar per sekund. */
  scrollSpeed: number;
  mechanic: Mechanic;
  boss: BossId;
  waves: readonly WaveDef[];
  obstacles: readonly ObstacleRow[];
}

export interface LevelDef {
  id: number;
  name: string;
  goldFactor: number;
  /** Null för banor som inte är byggda än. */
  content: LevelContent | null;
}

const row = (at: number, type: ObstacleId, ...x: number[]): ObstacleRow => ({ at, type, x });
const wave = (
  at: number,
  enemy: EnemyId,
  count: number,
  formation: Formation,
  x?: number,
): WaveDef => ({ at, enemy, count, formation, ...(x === undefined ? {} : { x }) });

const GRANSKOGEN: LevelContent = {
  assets: 'bana1',
  music: 'bana1',
  seconds: 120,
  scrollSpeed: 62,
  mechanic: { type: 'stockar' },
  boss: 'rovarhovdingen',
  waves: [
    wave(1, 'varg', 2, 'rad'),
    wave(5, 'varg', 3, 'kolumn', 80),
    wave(10, 'varg', 3, 'v'),
    wave(15, 'rovare', 1, 'rad'),
    wave(19, 'varg', 3, 'kolumn', 165),
    wave(24, 'rovare', 2, 'rad'),
    wave(30, 'varg', 4, 'sidor'),
    wave(36, 'rovare', 1, 'rad', 70),
    wave(39, 'varg', 3, 'rad'),
    wave(45, 'rovare', 2, 'rad'),
    wave(51, 'varg', 3, 'v'),
    wave(56, 'varg', 4, 'kolumn', 120),
    wave(61, 'rovare', 2, 'rad'),
    wave(64, 'varg', 4, 'sidor'),
    wave(69, 'varg', 3, 'v', 80),
    wave(71, 'rovare', 2, 'kolumn', 175),
    wave(75, 'varg', 4, 'rad'),
    wave(79, 'rovare', 3, 'v'),
    wave(82, 'varg', 3, 'kolumn', 70),
    wave(86, 'varg', 5, 'sidor'),
    wave(89, 'rovare', 2, 'rad'),
    wave(93, 'varg', 5, 'v'),
    wave(97, 'rovare', 3, 'rad'),
    wave(99, 'varg', 4, 'kolumn', 120),
    wave(103, 'varg', 5, 'rad'),
    wave(106, 'rovare', 3, 'v'),
    wave(110, 'varg', 6, 'sidor'),
    wave(113, 'rovare', 4, 'rad'),
  ],
  obstacles: [
    row(8, 'stock', 60),
    row(13, 'stubbe', 170),
    row(22, 'stock', 180),
    row(28, 'stubbe', 60, 120),
    row(34, 'stock', 55, 115),
    row(42, 'stock', 185, 125),
    row(48, 'stubbe', 50, 100, 190),
    row(54, 'stock', 120),
    row(59, 'stock', 55, 185),
    row(64, 'stubbe', 80, 160),
    row(69, 'stock', 60, 120),
    row(76, 'stock', 180, 120),
    row(81, 'stubbe', 45, 95, 145),
    row(87, 'stock', 55, 185),
    row(93, 'stock', 185, 125),
    row(96, 'stock', 55, 115),
    row(101, 'stubbe', 195, 145),
    row(106, 'stock', 55, 185),
    row(111, 'stock', 120),
    row(115, 'stock', 185, 125),
  ],
};

export const LEVELS: readonly LevelDef[] = [
  { id: 1, name: 'Granskogen', goldFactor: 1, content: GRANSKOGEN },
  { id: 2, name: 'Dimmiga myren', goldFactor: 1.25, content: null },
  { id: 3, name: 'Vilda forsen', goldFactor: 1.5, content: null },
  { id: 4, name: 'Frusna sjön', goldFactor: 1.75, content: null },
  { id: 5, name: 'Övergivna gruvan', goldFactor: 2, content: null },
  { id: 6, name: 'Norrskensfjället', goldFactor: 2.25, content: null },
  { id: 7, name: 'Trollberget', goldFactor: 2.5, content: null },
  { id: 8, name: 'Den stulna borgen', goldFactor: 2.75, content: null },
];

export type BuiltLevel = LevelDef & { content: LevelContent };

export function builtLevel(id: number): BuiltLevel | null {
  const level = LEVELS.find((candidate) => candidate.id === id);
  return level?.content ? { ...level, content: level.content } : null;
}
