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
    wave(1.5, 'varg', 2, 'rad'),
    wave(6, 'varg', 3, 'kolumn', 80),
    wave(11, 'rovare', 1, 'rad'),
    wave(15, 'varg', 3, 'v'),
    wave(20, 'rovare', 2, 'rad'),
    wave(25, 'varg', 4, 'sidor'),
    wave(31, 'varg', 3, 'kolumn', 165),
    wave(33, 'rovare', 1, 'rad', 70),
    wave(38, 'varg', 3, 'rad'),
    wave(43, 'rovare', 2, 'rad'),
    wave(47, 'varg', 3, 'v'),
    wave(52, 'varg', 4, 'kolumn', 120),
    wave(57, 'rovare', 3, 'rad'),
    wave(63, 'varg', 4, 'sidor'),
    wave(68, 'varg', 3, 'v', 80),
    wave(70, 'rovare', 2, 'kolumn', 175),
    wave(76, 'varg', 4, 'rad'),
    wave(81, 'rovare', 3, 'v'),
    wave(87, 'varg', 5, 'sidor'),
    wave(92, 'rovare', 2, 'rad'),
    wave(94, 'varg', 3, 'kolumn', 120),
    wave(100, 'varg', 5, 'v'),
    wave(105, 'rovare', 3, 'rad'),
    wave(110, 'varg', 5, 'sidor'),
    wave(114, 'rovare', 2, 'kolumn', 120),
  ],
  obstacles: [
    row(9, 'stock', 60),
    row(13, 'stubbe', 170),
    row(18, 'stock', 180),
    row(23, 'stubbe', 60, 120),
    row(28, 'stock', 55, 115),
    row(35, 'stock', 185, 125),
    row(41, 'stubbe', 50, 100, 190),
    row(45, 'stock', 120),
    row(50, 'stock', 55, 185),
    row(55, 'stubbe', 80, 160),
    row(60, 'stock', 60, 120),
    row(63, 'stock', 180, 120),
    row(67, 'stubbe', 120),
    row(73, 'stock', 55, 185),
    row(78, 'stubbe', 45, 95, 145),
    row(84, 'stock', 185, 125),
    row(87, 'stock', 55, 115),
    row(91, 'stubbe', 195, 145),
    row(97, 'stock', 55, 185),
    row(102, 'stock', 120),
    row(107, 'stubbe', 50, 190, 120),
    row(112, 'stock', 60, 120),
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
