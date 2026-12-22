import { describe, expect, it } from 'vitest';
import { noUpgrades } from '../../src/config/upgrades';
import {
  BEGINNER,
  EXPERT,
  SKILLED,
  career,
  median,
  playRound,
  type Career,
  type Skill,
} from '../balans-robot';

const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
const share = (values: number[], part: number): number =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length * part)] ?? 0;

/**
 * Kontrollerar balansmålen med simulerade spelare. `npm run balans` skriver ut siffrorna.
 * Simuleringen ersätter inte provspelning, men fångar stora fel när värden ändras.
 */
describe('balansmål för bana 1', () => {
  it('en nybörjares första runda tar 1-2 minuter och ger minst 60 guld', () => {
    const rounds = seeds.map((seed) => playRound(noUpgrades(), BEGINNER, seed));
    const seconds = rounds.map((round) => round.seconds);
    const gold = rounds.map((round) => round.gold);
    if (process.env['BALANS']) {
      console.info('Första rundan, sekunder (10, 50, 90 %):');
      console.info([0.1, 0.5, 0.9].map((part) => Math.round(share(seconds, part))));
      console.info('Första rundan, guld (10, 50, 90 %):');
      console.info([0.1, 0.5, 0.9].map((part) => share(gold, part)));
    }
    expect(median(seconds)).toBeGreaterThanOrEqual(60);
    expect(median(seconds)).toBeLessThanOrEqual(120);
    expect(share(gold, 0.1)).toBeGreaterThanOrEqual(60);
  });

  it('första bossen klaras efter cirka 3-5 rundor', () => {
    const careers = seeds.map((seed) => career(BEGINNER, seed, { how: 'smart' }));
    const careless = seeds.map((seed) => career(BEGINNER, seed).rounds.length);
    const rounds = careers.map((list) => list.rounds.length);
    const fight = careers.map((list) => list.rounds.at(-1)?.bossSeconds ?? 0);
    if (process.env['BALANS']) {
      const skilled = seeds.map((seed) => career(SKILLED, seed).rounds.length);
      console.info('Nybörjare, rundor till seger (10, 50, 90 %):');
      console.info([0.1, 0.5, 0.9].map((part) => share(rounds, part)));
      console.info('Van spelare, rundor till seger (10, 50, 90 %):');
      console.info([0.1, 0.5, 0.9].map((part) => share(skilled, part)));
      console.info(`Bossen tar ${Math.round(median(fight))} sekunder i mitten.`);
    }
    expect(median(rounds)).toBeGreaterThanOrEqual(3);
    expect(median(rounds)).toBeLessThanOrEqual(5);
    // Den som köper på måfå ska inte heller fastna.
    expect(median(careless)).toBeLessThanOrEqual(7);
  }, 60_000);

  it('även en expert behöver oftast uppgraderingar för att klara bossen', () => {
    const wins = seeds.filter((seed) => playRound(noUpgrades(), EXPERT, seed).won).length;
    const rounds = seeds.map((seed) => career(EXPERT, seed, { how: 'smart' }).rounds.length);
    if (process.env['BALANS']) {
      console.info(`Expert utan uppgraderingar vinner ${wins} av ${seeds.length} rundor.`);
      console.info('Expert, rundor till seger (10, 50, 90 %):');
      console.info([0.1, 0.5, 0.9].map((part) => share(rounds, part)));
    }
    expect(wins / seeds.length).toBeLessThanOrEqual(0.15);
    expect(median(rounds)).toBeGreaterThanOrEqual(2);
  }, 60_000);
});

const careers = new Map<string, Career>();

/** Spelar fram till och med en bana. Tidigare banor återanvänds mellan testerna. */
function careerUpTo(skill: Skill, seed: number, levelId: number): Career {
  const key = `${skill === EXPERT ? 'expert' : 'nybörjare'} ${seed} ${levelId}`;
  const known = careers.get(key);
  if (known) return known;
  const before = levelId > 1 ? careerUpTo(skill, seed, levelId - 1) : undefined;
  const played = career(skill, seed, { how: 'smart', levelId, ...(before ? { before } : {}) });
  careers.set(key, played);
  return played;
}

/** Rundor till seger på en bana, efter att alla tidigare banor har klarats. */
function roundsToWin(skill: Skill, levelId: number, count: number): number[] {
  return Array.from({ length: count }, (_, index) => {
    return careerUpTo(skill, index + 1, levelId).rounds.length;
  });
}

describe.each([
  { levelId: 2, name: 'Myrkäringen', least: 3 },
  { levelId: 3, name: 'Sjöormen', least: 3 },
  // Här har nybörjaren redan spelat ett dussin rundor och hunnit bli van.
  { levelId: 4, name: 'Isdraken', least: 2 },
])('balansmål för bana $levelId', ({ levelId, name, least }) => {
  it(`${name} klaras efter ungefär lika många rundor som första bossen`, () => {
    const beginner = roundsToWin(BEGINNER, levelId, 40);
    // Fler omgångar här, eftersom andelen annars varierar mycket med slumpen.
    const expert = roundsToWin(EXPERT, levelId, 100);
    const direct = expert.filter((rounds) => rounds === 1).length / expert.length;
    if (process.env['BALANS']) {
      console.info(`Bana ${levelId}, nybörjare, rundor till seger (10, 50, 90 %):`);
      console.info([0.1, 0.5, 0.9].map((part) => share(beginner, part)));
      console.info(`Bana ${levelId}, expert, rundor till seger (10, 50, 90 %):`);
      console.info([0.1, 0.5, 0.9].map((part) => share(expert, part)));
      console.info(`Expert som vinner på första försöket: ${Math.round(direct * 100)} %.`);
    }
    expect(median(beginner)).toBeGreaterThanOrEqual(least);
    expect(median(beginner)).toBeLessThanOrEqual(5);
    // Ingen ska köra fast, och även en expert ska ofta behöva mer än ett försök. Roboten är nästan felfri här.
    expect(median(expert)).toBeLessThanOrEqual(5);
    expect(direct).toBeLessThanOrEqual(0.7);
  }, 240_000);
});
