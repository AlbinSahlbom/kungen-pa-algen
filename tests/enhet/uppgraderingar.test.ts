import { describe, expect, it } from 'vitest';
import { START } from '../../src/config/balance';
import { MAX_UPGRADE_LEVEL, UPGRADE_IDS, noUpgrades } from '../../src/config/upgrades';
import { buyUpgrade, effectText, nextPrice, priceOf, statsFor } from '../../src/systems/upgrades';
import { damagePerSpira, startStats } from '../../src/systems/stats';

const maxed = () => {
  const levels = noUpgrades();
  for (const id of UPGRADE_IDS) levels[id] = MAX_UPGRADE_LEVEL;
  return levels;
};

describe('priser', () => {
  it('blir 2,5 gånger högre för varje nivå och slutar på 0 eller 5', () => {
    expect([1, 2, 3, 4, 5].map((level) => priceOf('spira', level))).toEqual([
      60, 150, 375, 940, 2345,
    ]);
    expect(priceOf('flerkast', 5)).toBe(13670);
    for (const id of UPGRADE_IDS) {
      for (const level of [1, 2, 3, 4, 5]) expect(priceOf(id, level) % 5).toBe(0);
    }
  });

  it('finns inte efter högsta nivån', () => {
    expect(nextPrice('spira', noUpgrades())).toBe(60);
    expect(nextPrice('spira', maxed())).toBeNull();
  });
});

describe('effekter', () => {
  it('ger startvärdena utan uppgraderingar', () => {
    expect(statsFor(noUpgrades())).toEqual(startStats());
  });

  it('stämmer med specifikationen på högsta nivån', () => {
    const stats = statsFor(maxed());
    expect(stats.spiraDamage).toBe(40);
    expect(stats.throwInterval).toBeCloseTo(0.225);
    expect(stats.maxHealth).toBe(200);
    expect(stats.goldFactor).toBeCloseTo(1.75);
    expect(stats.speed).toBe(START.speed + 50);
    expect(stats.hornDamage).toBe(140);
    expect(stats.hornCooldown).toBeCloseTo(2);
    expect(stats.obstacleDamageFactor).toBeCloseTo(0.4);
    expect(stats.pickupRange).toBe(86);
    expect(damagePerSpira(stats)).toBeCloseTo(48);
  });

  it('varje nivå syns i texten', () => {
    for (const id of UPGRADE_IDS) {
      const texts = [0, 1, 2, 3, 4, 5].map((level) => effectText(id, level));
      expect(new Set(texts).size).toBe(6);
    }
    expect(effectText('uthallighet', 1)).toBe('4,4 s');
    expect(effectText('spira', 0)).toBe(`${START.spiraDamage}`);
  });
});

describe('köp', () => {
  it('drar guldet och höjer nivån', () => {
    const purse = { gold: 100, upgrades: noUpgrades() };
    expect(buyUpgrade(purse, 'spira')).toBe('köpt');
    expect(purse).toMatchObject({ gold: 40, upgrades: { spira: 1 } });
  });

  it('ändrar ingenting när guldet inte räcker', () => {
    const purse = { gold: 59, upgrades: noUpgrades() };
    expect(buyUpgrade(purse, 'spira')).toBe('för lite guld');
    expect(purse).toEqual({ gold: 59, upgrades: noUpgrades() });
  });

  it('går inte förbi högsta nivån', () => {
    const purse = { gold: 99999, upgrades: maxed() };
    expect(buyUpgrade(purse, 'horn')).toBe('högsta nivån');
    expect(purse.gold).toBe(99999);
    expect(purse.upgrades.horn).toBe(MAX_UPGRADE_LEVEL);
  });
});
