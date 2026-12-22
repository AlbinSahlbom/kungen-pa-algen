import { LEVELS, type LevelDef } from '../config/levels';

export type LevelStatus = 'öppen' | 'låst' | 'snart';

export function statusOf(level: LevelDef, unlockedLevel: number): LevelStatus {
  if (!level.content) return 'snart';
  return level.id <= unlockedLevel ? 'öppen' : 'låst';
}

/** En besegrad boss låser upp nästa bana. Framsteg går aldrig bakåt. */
export function unlockAfter(save: { unlockedLevel: number }, beatenLevel: number): void {
  const next = Math.min(LEVELS.length, beatenLevel + 1);
  save.unlockedLevel = Math.max(save.unlockedLevel, next);
}
