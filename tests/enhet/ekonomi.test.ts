import { describe, expect, it } from 'vitest';
import { defaultSave } from '../../src/platform/saveData';
import { applyRound } from '../../src/systems/economy';

describe('rundans resultat', () => {
  it('lägger till guldet och uppdaterar bara slagna rekord', () => {
    const save = defaultSave();
    save.gold = 10;
    save.records = { distance: 500, kills: 5, gold: 40 };
    const beaten = applyRound(save, { distance: 400, kills: 9, gold: 60, won: false });
    expect(save.gold).toBe(70);
    expect(beaten).toEqual(['kills', 'gold']);
    expect(save.records).toEqual({ distance: 500, kills: 9, gold: 60 });
  });
});
