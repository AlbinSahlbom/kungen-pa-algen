import { mkdirSync, writeFileSync } from 'node:fs';
import { Mp3Encoder } from '@breezystack/lamejs';
import { ljudeffekter } from './ljudeffekter.ts';
import { LATAR } from './musik.ts';
import { framfor, RATE } from './synt.ts';
import { saveWav } from './wav.ts';

const UT = 'src/assets/genererat';
const KBPS = 48;
/** Början av låten läggs till även efter slutet, så att spelet kan repetera utan skarv. */
const EXTRA = 0.5;

function sparaMp3(sokvag: string, ljud: Float32Array): void {
  const topp = ljud.reduce((max, varde) => Math.max(max, Math.abs(varde)), 0.001);
  const skala = 0.89 / topp;
  const med = new Int16Array(ljud.length + Math.floor(EXTRA * RATE));
  for (let i = 0; i < med.length; i++) {
    med[i] = Math.round((ljud[i % ljud.length] ?? 0) * skala * 32767);
  }
  const kodare = new Mp3Encoder(1, RATE, KBPS);
  const delar: Uint8Array[] = [];
  for (let i = 0; i < med.length; i += 1152) {
    delar.push(new Uint8Array(kodare.encodeBuffer(med.subarray(i, i + 1152))));
  }
  delar.push(new Uint8Array(kodare.flush()));
  writeFileSync(sokvag, Buffer.concat(delar));
}

mkdirSync(UT, { recursive: true });
for (const [namn, ljud] of ljudeffekter()) saveWav(`${UT}/ljud-${namn}.wav`, ljud, RATE);

const langder: Record<string, number> = {};
for (const lat of LATAR) {
  const ljud = framfor(lat);
  langder[lat.namn] = ljud.length / RATE;
  sparaMp3(`${UT}/musik-${lat.namn}.mp3`, ljud);
}
// Spelet behöver låtarnas exakta längd för att repetera dem utan skarv.
writeFileSync(`${UT}/musik.json`, `${JSON.stringify(langder, null, 2)}\n`);
console.log('Ljudet är skapat.');
