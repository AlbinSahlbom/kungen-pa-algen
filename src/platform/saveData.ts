import { MAX_UPGRADE_LEVEL, UPGRADE_IDS, noUpgrades, type UpgradeLevels } from '../config/upgrades';

export const SAVE_VERSION = 1;
export const LEVEL_COUNT = 8;

export interface Settings {
  music: boolean;
  sfx: boolean;
  shake: boolean;
  hornSide: 'left' | 'right';
}

export interface Records {
  distance: number;
  kills: number;
  gold: number;
}

export interface SaveData {
  version: number;
  gold: number;
  upgrades: UpgradeLevels;
  /** Högsta upplåsta bana, 1 till 8. */
  unlockedLevel: number;
  records: Records;
  settings: Settings;
}

type Raw = Record<string, unknown>;
export type Migrations = Record<number, (old: Raw) => Raw>;

/**
 * Migreringar från version N till N + 1. När sparformatet ändras höjs SAVE_VERSION
 * och en funktion med den gamla versionen som nyckel läggs till här.
 */
export const MIGRATIONS: Migrations = {};

export function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    gold: 0,
    upgrades: noUpgrades(),
    unlockedLevel: 1,
    records: { distance: 0, kills: 0, gold: 0 },
    settings: { music: true, sfx: true, shake: true, hornSide: 'right' },
  };
}

function isObject(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function count(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function migrate(raw: Raw, migrations = MIGRATIONS, target = SAVE_VERSION): Raw {
  let data = raw;
  for (let version = count(raw['version'], 1, target); version < target; version++) {
    const step = migrations[version];
    if (!step) throw new Error(`Migrering saknas från version ${version}.`);
    data = { ...step(data), version: version + 1 };
  }
  return data;
}

/** Gör om okänd data till giltig speldata. Trasiga fält får standardvärden. */
export function readSave(value: unknown): SaveData | null {
  if (!isObject(value) || typeof value['version'] !== 'number') return null;
  const raw = migrate(value);
  const fallback = defaultSave();
  const upgrades = isObject(raw['upgrades']) ? raw['upgrades'] : {};
  const records = isObject(raw['records']) ? raw['records'] : {};
  const settings = isObject(raw['settings']) ? raw['settings'] : {};
  const big = Number.MAX_SAFE_INTEGER;
  for (const id of UPGRADE_IDS) {
    fallback.upgrades[id] = count(upgrades[id], 0, MAX_UPGRADE_LEVEL);
  }
  return {
    version: SAVE_VERSION,
    gold: count(raw['gold'], 0, big),
    upgrades: fallback.upgrades,
    unlockedLevel: count(raw['unlockedLevel'], 1, LEVEL_COUNT),
    records: {
      distance: count(records['distance'], 0, big),
      kills: count(records['kills'], 0, big),
      gold: count(records['gold'], 0, big),
    },
    settings: {
      music: flag(settings['music'], true),
      sfx: flag(settings['sfx'], true),
      shake: flag(settings['shake'], true),
      hornSide: settings['hornSide'] === 'left' ? 'left' : 'right',
    },
  };
}
