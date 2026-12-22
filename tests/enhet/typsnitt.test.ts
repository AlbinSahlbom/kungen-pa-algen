import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TILLGANGLIGA } from '../../tools/typsnitt';

const FONT = 'src/assets/genererat/typsnitt.xml';

describe('typsnittet', () => {
  it('har å, ä och ö, både små och stora', () => {
    const xml = readFileSync(FONT, 'utf8');
    for (const char of 'åäöÅÄÖ') expect(xml).toContain(`id="${char.codePointAt(0) ?? 0}"`);
  });

  it('har alla tecken som finns i spelets texter', () => {
    const missing = new Set<string>();
    for (const file of globSync('src/{config,scenes,systems}/**/*.ts')) {
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
      for (const [, text = ''] of code.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
        for (const char of text.replace(/\\./g, '')) {
          if (/[\p{L}\p{N}]/u.test(char) && !TILLGANGLIGA.has(char)) missing.add(char);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });
});
