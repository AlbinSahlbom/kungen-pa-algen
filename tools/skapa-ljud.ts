import { mkdirSync } from 'node:fs';
import { saveWav } from './wav.ts';

const OUT = 'src/assets/genererat';
const RATE = 22050;
mkdirSync(OUT, { recursive: true });

const testljud = new Float32Array(RATE * 0.25);
testljud.forEach((_, i) => {
  const t = i / RATE;
  const pitch = t < 0.1 ? 660 : 880;
  testljud[i] = ((t * pitch) % 1 < 0.5 ? 0.3 : -0.3) * (1 - t / 0.25);
});
saveWav(`${OUT}/testljud.wav`, testljud, RATE);
console.log('Ljudet är skapat.');
