import { describe, expect, it } from 'vitest';
import { LEVELS, type LevelDef } from '../../src/config/levels';
import { statusOf, unlockAfter } from '../../src/systems/progress';

const level = (id: number): LevelDef => LEVELS[id - 1] as LevelDef;

describe('bankartan', () => {
  it('visar byggda banor som öppna eller låsta och andra som kommande', () => {
    expect(statusOf(level(1), 1)).toBe('öppen');
    expect(statusOf({ ...level(1), id: 2 }, 1)).toBe('låst');
    expect(statusOf({ ...level(8), content: null }, 8)).toBe('snart');
  });

  it('låser upp nästa bana när bossen är besegrad', () => {
    const save = { unlockedLevel: 1 };
    unlockAfter(save, 1);
    expect(save.unlockedLevel).toBe(2);
    unlockAfter(save, 1);
    expect(save.unlockedLevel).toBe(2);
    save.unlockedLevel = 8;
    unlockAfter(save, 8);
    expect(save.unlockedLevel).toBe(8);
  });
});
