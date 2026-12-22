import { describe, expect, it } from 'vitest';
import { exportCode, importCode } from '../../src/platform/saveCode';
import { defaultSave } from '../../src/platform/saveData';

const save = { ...defaultSave(), gold: 777, unlockedLevel: 3 };

describe('export och import', () => {
  it('ger tillbaka samma data', () => {
    expect(importCode(exportCode(save))).toEqual(save);
  });

  it('tål radbrytningar och mellanslag', () => {
    const code = exportCode(save);
    expect(importCode(` ${code.slice(0, 20)}\n${code.slice(20)} `)).toEqual(save);
  });

  it('avvisar ogiltiga koder', () => {
    const code = exportCode(save);
    const changed = code.replace(/^(.{12})(.)/, (_, start: string, char: string) => {
      return start + (char === 'A' ? 'B' : 'A');
    });
    for (const bad of ['', 'hej', 'ALG1-abc-1', code.slice(0, -4), changed, `${code}-x`]) {
      expect(importCode(bad)).toBeNull();
    }
  });
});
