import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AUDIO, MUSIC, SOUNDS } from '../../src/config/audio';
import { LATAR } from '../../tools/musik';

const BYTES_PER_SECOND = 48_000 / 8;

describe('ljudfilerna', () => {
  it.each(Object.entries(MUSIC))('låten %s är längre än sin slinga', (id, { seconds }) => {
    const file = readFileSync(`src/assets/genererat/musik-${id}.mp3`);
    expect(file.length / BYTES_PER_SECOND).toBeGreaterThan(seconds + AUDIO.loopStart);
  });

  it('har musik för titel, stall, alla byggda banor och boss', () => {
    expect(LATAR.map((lat) => lat.namn).sort()).toEqual(Object.keys(MUSIC).sort());
  });

  it.each(Object.keys(SOUNDS))('ljudet %s finns och är inte tyst', (id) => {
    const file = readFileSync(`src/assets/genererat/ljud-${id}.wav`);
    let peak = 0;
    for (let i = 44; i + 1 < file.length; i += 2)
      peak = Math.max(peak, Math.abs(file.readInt16LE(i)));
    expect(peak).toBeGreaterThan(4000);
    expect(peak).toBeLessThan(32767);
  });
});
