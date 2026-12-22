import type { Bild } from './png.ts';
import { SKALA } from './farger.ts';
import { Duk } from './rita.ts';

const HORNIKON = [
  'f.f..f....f..f.f',
  'fff.ff....ff.fff',
  'FFffff....ffffFF',
  '.FFfff....fffFF.',
  '..eFffe..effFe..',
  '....eee..eee....',
  '.....eebbee.....',
  '......bccb......',
  '......bccb......',
  '......bffb......',
  '.......ee.......',
];

/** Små bilder för damm, flisor, gnistor och rök. */
export function effekter(): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  [3, 2.4, 1.6, 0.8].forEach((r, i) => {
    bilder.set(`damm/${i}`, new Duk(8, 8).oval(3.5, 3.5, r, r, ['b', 'c', 'd', 'e']));
  });
  [5.5, 6.5, 5, 3].forEach((r, i) => {
    const d = new Duk(16, 16).oval(7.5, 7.5, r, r, SKALA.vitt);
    if (i >= 1) d.oval(6, 9, r * 0.5, r * 0.5, ['m', 'o', 'p', 'p']);
    if (i >= 2) for (let y = 0; y < 16; y++) for (let x = y % 2; x < 16; x += 2) d.set(x, y, null);
    bilder.set(`rok/${i}`, d);
  });
  [2.2, 1.8, 1.3, 0.7].forEach((r, i) => {
    bilder.set(`stank/${i}`, new Duk(7, 7).oval(3, 3, r, r, ['K', 'a', 'b', 'c']));
    bilder.set(`droppe/${i}`, new Duk(7, 7).oval(3, 3, r, r, ['O', 'N', 'M', 'w']));
  });
  [2, 1.6, 1.2, 0.7].forEach((r, i) => {
    bilder.set(`sno/${i}`, new Duk(6, 6).oval(2.5, 2.5, r, r, ['N', 'M', 'w', 'w']));
  });
  [
    ['..Y..', '.YwY.', 'YwwwY', '.YwY.', '..Y..'],
    ['..y..', '..Y..', 'yYwYy', '..Y..', '..y..'],
    ['.....', '..y..', '.yYy.', '..y..', '.....'],
    ['.....', '.....', '..G..', '.....', '.....'],
  ].forEach((rader, i) => bilder.set(`gnista/${i}`, new Duk(5, 5).text(rader)));
  [
    ['ff...', '.dd..', '..cc.', '...bb'],
    ['..f..', '..d..', '..c..', '..b..'],
    ['...ff', '..dd.', '.cc..', 'bb...'],
    ['.....', 'fdcb.', '.....', '.....'],
  ].forEach((rader, i) => {
    bilder.set(`flisa/${i}`, new Duk(5, 4).text(rader));
    const is = { f: 'w', d: 'M', c: 'z', b: 'O' } as const;
    bilder.set(`isflisa/${i}`, new Duk(5, 4).text(rader, 0, 0, is));
  });
  bilder.set('hornikon', new Duk(18, 13).text(HORNIKON, 1, 1).kontur());
  return bilder;
}
