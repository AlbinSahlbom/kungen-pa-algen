import type { AssetGroupId } from '../assets/manifest';
import type { MusicId } from './audio';
import type { BossId } from './bosses';
import type { EnemyId } from './enemies';
import type { ObstacleId } from './obstacles';
import type { MudSize } from './swamp';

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

export interface MudPatch {
  at: number;
  x: number;
  size: MudSize;
}

export interface FogBank {
  from: number;
  to: number;
  /** 0 är helt klart och 1 är så tät dimma som möjligt. */
  density: number;
}

export type Mechanic =
  | { type: 'stockar' }
  | {
      type: 'myr';
      mud: readonly MudPatch[];
      fog: readonly FogBank[];
      /** Dimman under bossen, först lugn och sedan arg. */
      bossFog: readonly [calm: number, angry: number];
    };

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
    wave(1, 'varg', 1, 'rad'),
    wave(5, 'varg', 2, 'rad'),
    wave(10, 'varg', 2, 'kolumn', 80),
    wave(15, 'rovare', 1, 'rad'),
    wave(20, 'varg', 2, 'rad'),
    wave(25, 'rovare', 1, 'rad', 150),
    wave(30, 'varg', 3, 'sidor'),
    wave(36, 'rovare', 1, 'rad', 70),
    wave(40, 'varg', 2, 'rad'),
    wave(45, 'rovare', 2, 'rad'),
    wave(52, 'varg', 3, 'kolumn', 120),
    wave(58, 'rovare', 1, 'rad'),
    wave(62, 'varg', 3, 'v'),
    wave(68, 'rovare', 2, 'rad'),
    wave(73, 'varg', 3, 'sidor'),
    wave(78, 'rovare', 2, 'kolumn', 175),
    wave(82, 'varg', 3, 'rad'),
    wave(87, 'rovare', 2, 'rad'),
    wave(91, 'varg', 4, 'sidor'),
    wave(96, 'rovare', 2, 'v'),
    wave(100, 'varg', 3, 'kolumn', 120),
    wave(104, 'varg', 4, 'rad'),
    wave(108, 'rovare', 3, 'rad'),
    wave(113, 'varg', 4, 'v'),
  ],
  obstacles: [
    row(8, 'stock', 60),
    row(18, 'stubbe', 170),
    row(28, 'stock', 180),
    row(38, 'stubbe', 60, 120),
    row(48, 'stock', 55),
    row(55, 'stubbe', 80, 160),
    row(60, 'stock', 55, 185),
    row(66, 'stock', 120),
    row(71, 'stubbe', 50, 100, 190),
    row(76, 'stock', 180, 120),
    row(81, 'stubbe', 45, 95, 145),
    row(86, 'stock', 55, 185),
    row(91, 'stock', 185, 125),
    row(96, 'stock', 55, 115),
    row(101, 'stubbe', 195, 145),
    row(106, 'stock', 55, 185),
    row(111, 'stock', 120),
    row(115, 'stock', 185, 125),
  ],
};

const mud = (at: number, x: number, size: MudSize = 'stor'): MudPatch => ({ at, x, size });
const fog = (from: number, to: number, density: number): FogBank => ({ from, to, density });

const DIMMIGA_MYREN: LevelContent = {
  assets: 'bana2',
  music: 'bana2',
  seconds: 120,
  scrollSpeed: 58,
  mechanic: {
    type: 'myr',
    mud: [
      mud(3, 150),
      mud(9, 70),
      mud(14, 175, 'liten'),
      mud(17, 105),
      mud(24, 60, 'liten'),
      mud(26, 165),
      mud(33, 90),
      mud(39, 185, 'liten'),
      mud(41, 130),
      mud(48, 60),
      mud(52, 170),
      mud(58, 115, 'liten'),
      mud(62, 75),
      mud(63, 180),
      mud(70, 130),
      mud(76, 60),
      mud(79, 160, 'liten'),
      mud(84, 100),
      mud(89, 185),
      mud(94, 65, 'liten'),
      mud(97, 135),
      mud(103, 75),
      mud(105, 175),
      mud(111, 120),
      mud(116, 65, 'liten'),
    ],
    fog: [fog(18, 40, 0.75), fog(54, 78, 0.9), fog(92, 116, 1)],
    bossFog: [0.35, 0.8],
  },
  boss: 'myrkaringen',
  waves: [
    wave(1.5, 'irrbloss', 1, 'rad'),
    wave(6, 'irrbloss', 2, 'rad'),
    wave(12, 'nacken', 1, 'rad', 80),
    wave(20, 'irrbloss', 2, 'kolumn', 165),
    wave(26, 'nacken', 1, 'rad', 160),
    wave(33, 'irrbloss', 2, 'rad'),
    wave(39, 'nacken', 1, 'rad'),
    wave(46, 'irrbloss', 3, 'sidor'),
    wave(53, 'nacken', 2, 'rad'),
    wave(61, 'irrbloss', 2, 'rad'),
    wave(66, 'nacken', 1, 'rad', 70),
    wave(72, 'irrbloss', 3, 'kolumn', 170),
    wave(79, 'nacken', 2, 'rad'),
    wave(87, 'irrbloss', 4, 'v'),
    wave(94, 'nacken', 2, 'rad', 110),
    wave(100, 'irrbloss', 4, 'sidor'),
    wave(107, 'nacken', 3, 'rad'),
    wave(113, 'irrbloss', 4, 'rad'),
  ],
  obstacles: [
    row(8, 'bjork', 180),
    row(15, 'rotvalta', 60, 110),
    row(21, 'bjork', 120),
    row(29, 'bjork', 55),
    row(31, 'rotvalta', 150, 190),
    row(37, 'bjork', 185, 130),
    row(44, 'rotvalta', 60, 120, 180),
    row(50, 'bjork', 60, 115),
    row(56, 'bjork', 185),
    row(60, 'rotvalta', 70, 130),
    row(67, 'bjork', 55, 185),
    row(73, 'rotvalta', 100, 150, 195),
    row(78, 'bjork', 60, 115),
    row(86, 'bjork', 185, 130),
    row(91, 'rotvalta', 60, 120),
    row(96, 'bjork', 55, 185),
    row(101, 'rotvalta', 95, 145, 195),
    row(108, 'bjork', 60, 115),
    row(114, 'bjork', 185, 130),
  ],
};

export const LEVELS: readonly LevelDef[] = [
  { id: 1, name: 'Granskogen', goldFactor: 1, content: GRANSKOGEN },
  { id: 2, name: 'Dimmiga myren', goldFactor: 1.25, content: DIMMIGA_MYREN },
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
