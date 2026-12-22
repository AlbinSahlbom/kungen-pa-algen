import { describe, expect, it } from 'vitest';
import { defaultSave, migrate, readSave } from '../../src/platform/saveData';
import { SAVE_KEY, SaveStore } from '../../src/platform/saveStore';

function memory(initial?: string) {
  const values = new Map<string, string>();
  if (initial !== undefined) values.set(SAVE_KEY, initial);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe('sparning', () => {
  it('sparar och läser tillbaka normal data', () => {
    const storage = memory();
    const store = new SaveStore(() => storage);
    store.update((data) => {
      data.gold = 123;
      data.upgrades.horn = 3;
      data.unlockedLevel = 2;
      data.settings.hornSide = 'left';
      data.records.distance = 900;
    });
    const again = new SaveStore(() => storage);
    expect(again.data).toEqual(store.data);
    expect(again.data.gold).toBe(123);
    expect(again.available).toBe(true);
  });

  it('använder prefixet kungen-pa-algen:', () => {
    expect(SAVE_KEY.startsWith('kungen-pa-algen:')).toBe(true);
  });

  it.each(['', '{', 'null', '[]', '42', '"text"', '{"gold":5}'])(
    'börjar om när datan är trasig: %s',
    (text) => {
      expect(new SaveStore(() => memory(text)).data).toEqual(defaultSave());
    },
  );

  it('lagar enstaka trasiga fält och behåller resten', () => {
    const data = readSave({
      version: 1,
      gold: -5,
      upgrades: { spira: 99, horn: '3', kastarm: 2.7 },
      unlockedLevel: 40,
      records: null,
      settings: { music: 'ja', shake: false },
    });
    expect(data?.gold).toBe(0);
    expect(data?.upgrades).toMatchObject({ spira: 5, horn: 0, kastarm: 2 });
    expect(data?.unlockedLevel).toBe(8);
    expect(data?.records).toEqual({ distance: 0, kills: 0, gold: 0 });
    expect(data?.settings).toMatchObject({ music: true, shake: false });
  });

  it('fungerar när lagringen saknas', () => {
    const store = new SaveStore(() => {
      throw new Error('Blockerad');
    });
    expect(store.available).toBe(false);
    expect(store.update((data) => (data.gold = 10))).toBe(false);
    expect(store.data.gold).toBe(10);
  });

  it('märker när lagringen är full', () => {
    const store = new SaveStore(() => ({
      getItem: () => null,
      setItem: () => {
        throw new Error('Full');
      },
    }));
    expect(store.available).toBe(false);
  });

  it('kör migreringar i ordning', () => {
    const migrated = migrate(
      { version: 1, mynt: 7 },
      {
        1: ({ mynt }) => ({ guld: mynt }),
        2: ({ guld }) => ({ gold: Number(guld) * 10 }),
      },
      3,
    );
    expect(migrated).toEqual({ version: 3, gold: 70 });
  });

  it('säger ifrån om en migrering saknas', () => {
    expect(() => migrate({ version: 1 }, {}, 2)).toThrow();
  });
});
