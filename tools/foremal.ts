import { Duk } from './rita.ts';
import type { Bild } from './png.ts';

const MYNT = [
  ['.GyyG.', 'GyYYyG', 'yYGyyy', 'yYGyyy', 'GyyyyG', '.GGGG.'],
  ['.Gyy..', '.yYyG.', '.YGyy.', '.YGyy.', '.yyyG.', '.GGG..'],
  ['..yy..', '..Yy..', '..Yy..', '..Yy..', '..yy..', '..GG..'],
  ['..yyG.', '.GyYy.', '.yyGY.', '.yyGY.', '.Gyyy.', '..GGG.'],
];

const HJARTA = [
  '.RRs..ssR.',
  'RsSSsssssR',
  'sSwSsssssR',
  'sSSssssssR',
  'sssssssssR',
  '.sssssssR.',
  '..sssssR..',
  '...sssR...',
  '....sR....',
];

const KANTARELL = [
  '.Gy......yG.',
  'GyYyG..GyYyG',
  'yYYYyyyyYYYy',
  'GyYYYYYYYYyG',
  '.GyyyYYyyyG.',
  '..GyGyyGyG..',
  '...GyGyGG...',
  '....GyyG....',
  '....GyyG....',
  '....GyyG....',
  '.....GG.....',
];

const MJODHORN = [
  '........wwww',
  '......yYYwww',
  '....GyyyYYyG',
  '...ffyyyyyG.',
  '..fFeefyGG..',
  '.fFeeecG....',
  '.fFeed......',
  '.feedc......',
  '.eedc.......',
  '..dcG.......',
  '...Gy.......',
];

const GULDAPPLE = [
  '.....b.XX.',
  '....b.XV..',
  '..GyybyyG.',
  '.GyYYyyyyG',
  'GyYwYyyyyG',
  'yyYYyyyyyG',
  'yyyyyyyyGG',
  'GyyyyyyyG.',
  '.GyyyyyGG.',
  '..GGyGGG..',
];

const UTROP = ['yyy', 'YYy', 'YYy', 'YYy', 'yYy', '.y.', '...', 'yyy', 'yYy'];

function fran(rader: readonly string[]): Duk {
  const bredd = Math.max(...rader.map((rad) => rad.length));
  return new Duk(bredd + 2, rader.length + 2).text(rader, 1, 1).kontur();
}

/** Mynt och tillfälliga föremål. */
export function foremal(): Map<string, Bild> {
  const bilder = new Map<string, Bild>();
  MYNT.forEach((rader, i) => bilder.set(`mynt/${i}`, fran(rader)));
  bilder.set('hjarta', fran(HJARTA));
  bilder.set('kantarell', fran(KANTARELL));
  bilder.set('mjodhorn', fran(MJODHORN));
  bilder.set('guldapple', fran(GULDAPPLE));
  bilder.set('utrop', fran(UTROP));
  return bilder;
}
