import { describe, expect, it } from 'vitest';
import {
  MAX_UPGRADE_LEVEL,
  UPGRADE_IDS,
  noUpgrades,
  type UpgradeLevels,
} from '../../src/config/upgrades';
import { priceOf } from '../../src/systems/upgrades';
import {
  BEGINNER,
  EXPERT,
  SKILLED,
  career,
  median,
  playRound,
  type Career,
  type Shopping,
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
    // Högst var fjärde runda. Ägaren ville ha det lite lättare än de 15 % som gällde först.
    expect(wins / seeds.length).toBeLessThanOrEqual(0.25);
    expect(median(rounds)).toBeGreaterThanOrEqual(2);
  }, 60_000);
});

const PLAYERS = { nybörjare: BEGINNER, van: SKILLED, expert: EXPERT };
const careers = new Map<string, Career>();

/** Spelar fram till och med en bana. Tidigare banor återanvänds mellan testerna. */
function careerUpTo(
  player: keyof typeof PLAYERS,
  how: Shopping,
  seed: number,
  levelId: number,
): Career {
  const key = `${player} ${how} ${seed} ${levelId}`;
  const known = careers.get(key);
  if (known) return known;
  const before = levelId > 1 ? careerUpTo(player, how, seed, levelId - 1) : undefined;
  const played = career(PLAYERS[player], seed, { how, levelId, ...(before ? { before } : {}) });
  careers.set(key, played);
  return played;
}

/** Priset för allt upp till och med de här nivåerna. */
function costOf(levels: UpgradeLevels): number {
  let sum = 0;
  for (const id of UPGRADE_IDS) {
    for (let level = 1; level <= levels[id]; level++) sum += priceOf(id, level);
  }
  return sum;
}

const EVERYTHING = costOf(
  Object.fromEntries(UPGRADE_IDS.map((id) => [id, MAX_UPGRADE_LEVEL])) as UpgradeLevels,
);

/** Hur stor del av kostnaden för alla uppgraderingar som är betald. */
const paidPart = ({ purse }: Career): number => costOf(purse.levels) / EVERYTHING;

describe.each([
  { levelId: 2, name: 'Myrkäringen' },
  { levelId: 3, name: 'Sjöormen' },
  { levelId: 4, name: 'Isdraken' },
])('balansmål för bana $levelId', ({ levelId, name }) => {
  // Ingen uppgradering ska vara nödvändig: banan ska gå att klara i rimlig tid vad man än köper.
  it.each([
    { player: 'nybörjare', how: 'smart', most: 4 },
    { player: 'nybörjare', how: 'slumpvis', most: 4 },
    { player: 'nybörjare', how: 'ägaren', most: 6 },
    { player: 'van', how: 'ägaren', most: 5 },
    { player: 'expert', how: 'ägaren', most: 4 },
  ] as const)(
    `${name} klaras av en $player som handlar $how`,
    ({ player, how, most }) => {
      const list = seeds.map((seed) => careerUpTo(player, how, seed, levelId));
      const rounds = list.map((played) => played.rounds.length);
      const direct = rounds.filter((count) => count === 1).length / rounds.length;
      if (process.env['BALANS']) {
        const spread = [0.1, 0.5, 0.9].map((part) => share(rounds, part)).join(', ');
        console.info(`Bana ${levelId}, ${player}, ${how}: ${spread} rundor (10, 50, 90 %).`);
        console.info(
          `  Direkt: ${Math.round(direct * 100)} %. Betalt: ${Math.round(median(list.map(paidPart)) * 100)} %.`,
        );
      }
      expect(median(rounds)).toBeLessThanOrEqual(most);
      expect(share(rounds, 0.9)).toBeLessThanOrEqual(10);
      // Utmaningen ska finnas kvar för den som inte satsar allt på skada.
      if (how === 'ägaren') expect(direct).toBeLessThanOrEqual(0.7);
      // Halvvägs genom spelet ska det mesta vara kvar att spara till.
      expect(median(list.map(paidPart))).toBeLessThanOrEqual(0.3);
    },
    240_000,
  );
});
