import { mkdirSync } from 'node:fs';
import { Bild } from './png.ts';

const OUT = 'src/assets/genererat';
mkdirSync(OUT, { recursive: true });

const KRONA = [
  '..g...g...g..',
  '.gyg.gyg.gyg.',
  '..g...g...g..',
  '..gg.ggg.gg..',
  '..ggggrgggg..',
  '..yyyyyyyyy..',
];
const COLORS: Record<string, string> = { g: '#f2c14e', y: '#fbe8a0', r: '#c8373f' };

const krona = new Bild(13, 6);
KRONA.forEach((row, y) => [...row].forEach((char, x) => krona.set(x, y, COLORS[char] ?? null)));
krona.save(`${OUT}/testbild.png`);
console.log('Grafiken är skapad.');
