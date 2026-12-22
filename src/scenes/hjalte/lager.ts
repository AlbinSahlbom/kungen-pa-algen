import type { UpgradeLevels } from '../../config/upgrades';

/**
 * Kungen och älgen är uppbyggda av lager, så att varje uppgradering syns var för sig.
 * Den här filen bestämmer vilka lager som används och var de hamnar i varje ruta.
 */
export interface Lager {
  bild: string;
  dx: number;
  dy: number;
}

export const HERO_SIZE = { w: 68, h: 80 } as const;
/** Var älgens mitt ligger i rutan. */
export const HERO_CENTER = { x: 34, y: 48 } as const;
export const PORTRAIT_SIZE = { w: 144, h: 116 } as const;

export type HeroFrame =
  `rid${0 | 1 | 2 | 3}-arm${0 | 1 | 2}` | 'stot0' | 'stot1' | 'traff' | 'dod0' | 'dod1' | 'dod2';

export const HERO_FRAMES: readonly HeroFrame[] = [
  ...([0, 1, 2, 3] as const).flatMap((ben) =>
    ([0, 1, 2] as const).map((arm) => `rid${ben}-arm${arm}` as const),
  ),
  'stot0',
  'stot1',
  'traff',
  'dod0',
  'dod1',
  'dod2',
];

interface Pose {
  /** Benens ruta. */
  ben: string;
  arm: 0 | 1 | 2;
  /** Förskjutning av älgens kropp, älgens huvud och kungen. */
  kropp: readonly [number, number];
  huvud: readonly [number, number];
  kung: readonly [number, number];
  krona: readonly [number, number];
}

const GUPP = [0, -1, 0, 1] as const;

function poseFor(frame: HeroFrame): Pose {
  const still: Pose = {
    ben: '0',
    arm: 0,
    kropp: [0, 0],
    huvud: [0, 0],
    kung: [0, 0],
    krona: [0, 0],
  };
  switch (frame) {
    case 'stot0':
      return { ...still, ben: 'rus0', huvud: [0, -4], kung: [0, 1], krona: [0, 1] };
    case 'stot1':
      return { ...still, ben: 'rus1', huvud: [0, -5], kung: [0, 0], krona: [0, 0] };
    case 'traff':
      return { ...still, ben: '2', huvud: [-1, 2], kung: [1, 3], krona: [2, -1], arm: 1 };
    case 'dod0':
      return { ...still, ben: 'spret', huvud: [0, 3], kung: [4, 0], krona: [6, -5], arm: 2 };
    case 'dod1':
      return { ...still, ben: 'spret', huvud: [0, 5], kung: [9, 6], krona: [11, -9], arm: 2 };
    case 'dod2':
      return { ...still, ben: 'spret', huvud: [0, 7], kung: [12, 12], krona: [-14, 20], arm: 2 };
    default: {
      const ben = Number(frame[3]) as 0 | 1 | 2 | 3;
      const arm = Number(frame.at(-1)) as 0 | 1 | 2;
      const y = GUPP[ben];
      return {
        ben: `${ben}`,
        arm,
        kropp: [0, y],
        huvud: [0, GUPP[(ben + 1) % 4] ?? 0],
        kung: [0, y],
        krona: [0, y],
      };
    }
  }
}

/** Lager som bara finns när uppgraderingen är köpt. */
function bought(prefix: string, level: number): string[] {
  return level > 0 ? [`${prefix}/${level}`] : [];
}

/** Lagren för en ruta i spelet, nerifrån och upp. Simmande älgar har skum i stället för ben. */
export function heroLayers(levels: UpgradeLevels, frame: HeroFrame, swimming = false): Lager[] {
  const pose = poseFor(frame);
  const at = ([dx, dy]: readonly [number, number], ...names: string[]): Lager[] =>
    names.map((name) => ({ bild: `hjalte/${name}`, dx, dy }));
  const { arm } = pose;
  return [
    ...at(pose.kropp, ...(swimming ? [] : [`ben/${levels.hovar}/${pose.ben}`])),
    ...at(pose.kropp, `kropp/${levels.pals}`),
    ...at(pose.huvud, 'huvud', `horn/${levels.horn}`),
    ...at(pose.kropp, ...bought('seldon', levels.uthallighet)),
    ...at([0, 0], ...(swimming ? [`skum/${Number(pose.ben) % 2 || 0}`] : [])),
    ...at(pose.huvud, ...bought('plym', levels.uthallighet)),
    ...at(pose.kropp, ...bought('klocka', levels.magnetklocka)),
    ...at(pose.kung, ...bought('ryggspiror', levels.flerkast), `mantel/${levels.rustning}`),
    ...at(pose.kropp, ...bought('kista', levels.skattkista)),
    ...at(pose.kung, `arm/${levels.kastarm}/${arm}`),
    ...at(pose.kung, ...(arm === 2 ? [] : [`spira/${levels.spira}/${arm}`])),
    ...at(pose.kung, 'kunghuvud'),
    ...at(pose.krona, 'krona'),
  ];
}

/** Lagren för den stora bilden från sidan. `breath` är 0 eller 1. */
export function portraitLayers(levels: UpgradeLevels, breath: 0 | 1): Lager[] {
  const at = (dy: number, ...names: string[]): Lager[] =>
    names.map((name) => ({ bild: `sida/${name}`, dx: 0, dy }));
  return [
    ...at(0, `ben/${levels.hovar}`),
    ...at(breath, `horn-bak/${levels.horn}`),
    ...at(breath, `kropp/${levels.pals}`),
    ...at(breath, ...bought('seldon', levels.uthallighet)),
    ...at(breath, ...bought('klocka', levels.magnetklocka)),
    ...at(breath, `horn/${levels.horn}`),
    ...at(breath, ...bought('kista', levels.skattkista)),
    ...at(breath, ...bought('ryggspiror', levels.flerkast)),
    ...at(breath, `kung/${levels.rustning}`),
    ...at(breath, `spira/${levels.spira}`, `arm/${levels.kastarm}`),
  ];
}
