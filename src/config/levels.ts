import type { AssetGroupId } from '../assets/manifest';
import type { MusicId } from './audio';
import type { BossId } from './bosses';
import type { EnemyId } from './enemies';
import type { HoleSize } from './ice';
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

export interface Current {
  from: number;
  to: number;
  /** Pixlar per sekund. Negativt drar åt vänster. */
  push: number;
}

export interface HolePatch {
  at: number;
  x: number;
  size: HoleSize;
}

export type Mechanic =
  | { type: 'stockar' }
  | {
      type: 'myr';
      mud: readonly MudPatch[];
      fog: readonly FogBank[];
      /** Dimman under bossen, först lugn och sedan arg. */
      bossFog: readonly [calm: number, angry: number];
    }
  | {
      type: 'fors';
      currents: readonly Current[];
      /** Under bossen växlar strömmen håll så här ofta, i sekunder, med den här styrkan. */
      bossCurrent: { every: number; push: number };
    }
  | { type: 'is'; holes: readonly HolePatch[] };

/** Vad älgen rör sig på. Styr hur den ser ut och vad som stänker om den. */
export type Ground = 'mark' | 'vatten' | 'is';

export interface LevelContent {
  assets: AssetGroupId;
  music: MusicId;
  ground: Ground;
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
  ground: 'mark',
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
  ground: 'mark',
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

const current = (from: number, to: number, push: number): Current => ({ from, to, push });

const VILDA_FORSEN: LevelContent = {
  assets: 'bana3',
  music: 'bana3',
  ground: 'vatten',
  seconds: 120,
  scrollSpeed: 72,
  mechanic: {
    type: 'fors',
    currents: [
      current(5, 14, 28),
      current(18, 28, -36),
      current(32, 43, 44),
      current(47, 58, -48),
      current(62, 70, 52),
      current(70, 80, -52),
      current(85, 96, 58),
      current(99, 107, -58),
      current(107, 117, 60),
    ],
    bossCurrent: { every: 7, push: 38 },
  },
  boss: 'sjoormen',
  waves: [
    wave(1.5, 'gadda', 1, 'rad'),
    wave(7, 'gadda', 2, 'rad'),
    wave(14, 'flodtroll', 1, 'rad', 90),
    wave(21, 'gadda', 2, 'kolumn', 160),
    wave(28, 'flodtroll', 1, 'rad', 160),
    wave(31, 'gadda', 1, 'rad', 70),
    wave(38, 'gadda', 3, 'rad'),
    wave(46, 'flodtroll', 2, 'rad'),
    wave(54, 'gadda', 3, 'v'),
    wave(61, 'flodtroll', 1, 'rad'),
    wave(64, 'gadda', 2, 'rad'),
    wave(71, 'gadda', 3, 'kolumn', 120),
    wave(78, 'flodtroll', 2, 'rad'),
    wave(84, 'gadda', 3, 'rad'),
    wave(91, 'flodtroll', 2, 'v'),
    wave(95, 'gadda', 2, 'rad'),
    wave(101, 'gadda', 4, 'rad'),
    wave(108, 'flodtroll', 2, 'rad'),
    wave(112, 'gadda', 3, 'v'),
  ],
  obstacles: [
    row(4, 'forssten', 170),
    row(10, 'flotte', 60),
    row(17, 'forssten', 70, 130),
    row(24, 'flotte', 180),
    row(30, 'forssten', 50, 110, 190),
    row(36, 'flotte', 60, 115),
    row(42, 'forssten', 150),
    row(48, 'flotte', 185),
    row(53, 'forssten', 60, 120),
    row(59, 'flotte', 55, 185),
    row(66, 'forssten', 90, 160),
    row(72, 'flotte', 185, 130),
    row(77, 'forssten', 55, 115, 195),
    row(83, 'flotte', 120),
    row(88, 'forssten', 60, 175),
    row(94, 'flotte', 60, 115),
    row(99, 'forssten', 120, 180),
    row(104, 'flotte', 55, 185),
    row(110, 'forssten', 60, 120, 185),
    row(115, 'flotte', 120),
  ],
};

const hole = (at: number, x: number, size: HoleSize = 'stor'): HolePatch => ({ at, x, size });

const FRUSNA_SJON: LevelContent = {
  assets: 'bana4',
  music: 'bana4',
  ground: 'is',
  seconds: 120,
  scrollSpeed: 66,
  mechanic: {
    type: 'is',
    holes: [
      hole(4, 80),
      hole(11, 170),
      hole(16, 60, 'liten'),
      hole(20, 120),
      hole(27, 190),
      hole(28, 75, 'liten'),
      hole(35, 100),
      hole(40, 175, 'liten'),
      hole(45, 60),
      hole(46, 150, 'liten'),
      hole(53, 185),
      hole(58, 110),
      hole(64, 60),
      hole(65, 180, 'liten'),
      hole(71, 135),
      hole(76, 70, 'liten'),
      hole(81, 185),
      hole(82, 100, 'liten'),
      hole(88, 60),
      hole(93, 150),
      hole(98, 85, 'liten'),
      hole(99, 190),
      hole(105, 120),
      hole(110, 55),
      hole(111, 175, 'liten'),
      hole(116, 115),
    ],
  },
  boss: 'isdraken',
  waves: [
    wave(1.5, 'svan', 1, 'rad', 70),
    wave(6, 'istroll', 1, 'rad'),
    wave(12, 'svan', 2, 'sidor'),
    wave(19, 'istroll', 2, 'rad'),
    wave(26, 'svan', 2, 'rad'),
    wave(33, 'istroll', 2, 'kolumn', 160),
    wave(40, 'svan', 3, 'sidor'),
    wave(47, 'istroll', 2, 'rad'),
    wave(54, 'svan', 2, 'kolumn', 70),
    wave(58, 'istroll', 1, 'rad', 170),
    wave(64, 'istroll', 3, 'v'),
    wave(71, 'svan', 3, 'rad'),
    wave(78, 'istroll', 2, 'sidor'),
    wave(82, 'svan', 2, 'sidor'),
    wave(89, 'istroll', 3, 'rad'),
    wave(96, 'svan', 4, 'sidor'),
    wave(103, 'istroll', 3, 'kolumn', 120),
    wave(108, 'svan', 2, 'rad'),
    wave(113, 'istroll', 3, 'v'),
  ],
  obstacles: [
    row(8, 'isblock', 60, 110),
    row(14, 'frusenstock', 185),
    row(23, 'isblock', 170),
    row(31, 'frusenstock', 55),
    row(38, 'isblock', 60, 175),
    row(43, 'frusenstock', 120),
    row(49, 'isblock', 90, 190),
    row(55, 'frusenstock', 55),
    row(61, 'isblock', 160),
    row(68, 'frusenstock', 185),
    row(73, 'isblock', 55),
    row(79, 'frusenstock', 120),
    row(85, 'isblock', 55, 165),
    row(91, 'frusenstock', 185),
    row(96, 'isblock', 120),
    row(102, 'frusenstock', 55),
    row(107, 'isblock', 190),
    row(113, 'frusenstock', 120),
  ],
};

export const LEVELS: readonly LevelDef[] = [
  { id: 1, name: 'Granskogen', goldFactor: 1, content: GRANSKOGEN },
  { id: 2, name: 'Dimmiga myren', goldFactor: 1.25, content: DIMMIGA_MYREN },
  { id: 3, name: 'Vilda forsen', goldFactor: 1.5, content: VILDA_FORSEN },
  { id: 4, name: 'Frusna sjön', goldFactor: 1.75, content: FRUSNA_SJON },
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
