import { START } from '../config/balance';
import { UPGRADE_EFFECTS as EFFECT } from '../config/upgradeEffects';
import {
  MAX_UPGRADE_LEVEL,
  PRICE_FACTOR,
  PRICE_STEP,
  UPGRADES,
  noUpgrades,
  type UpgradeId,
  type UpgradeLevels,
} from '../config/upgrades';
import { THROW_PATTERNS } from '../config/throwing';
import { startStats, type Stats } from './stats';

/** Priset för att nå en viss nivå, från 1 till 5. */
export function priceOf(id: UpgradeId, level: number): number {
  const price = UPGRADES[id].basePrice * PRICE_FACTOR ** (level - 1);
  return Math.round(price / PRICE_STEP) * PRICE_STEP;
}

/** Priset för nästa nivå, eller null när uppgraderingen är färdig. */
export function nextPrice(id: UpgradeId, levels: UpgradeLevels): number | null {
  const next = levels[id] + 1;
  return next > MAX_UPGRADE_LEVEL ? null : priceOf(id, next);
}

export function statsFor(levels: UpgradeLevels): Stats {
  const start = startStats();
  return {
    maxHealth: start.maxHealth + EFFECT.health * levels.rustning,
    spiraDamage: start.spiraDamage + EFFECT.spiraDamage * levels.spira,
    throwInterval: start.throwInterval - EFFECT.throwIntervalSeconds * levels.kastarm,
    throwPattern: levels.flerkast,
    speed: start.speed + EFFECT.speed * levels.hovar,
    hornDamage: start.hornDamage + EFFECT.hornDamage * levels.horn,
    hornCooldown: start.hornCooldown - EFFECT.hornCooldownSeconds * levels.uthallighet,
    obstacleDamageFactor: 1 - EFFECT.obstacleProtection * levels.pals,
    pickupRange: start.pickupRange + EFFECT.pickupRange * levels.magnetklocka,
    goldFactor: 1 + EFFECT.gold * levels.skattkista,
  };
}

interface Purse {
  gold: number;
  upgrades: UpgradeLevels;
}

export type PurchaseResult = 'köpt' | 'för lite guld' | 'högsta nivån';

/** Köper nästa nivå om det går. Ändrar ingenting annars. */
export function buyUpgrade(purse: Purse, id: UpgradeId): PurchaseResult {
  const price = nextPrice(id, purse.upgrades);
  if (price === null) return 'högsta nivån';
  if (purse.gold < price) return 'för lite guld';
  purse.gold -= price;
  purse.upgrades[id] += 1;
  return 'köpt';
}

const decimal = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 1 });
const percent = (part: number): string => `${Math.round(part * 100)} %`;

/** Effekten av en uppgradering på en viss nivå, som text för spelaren. */
export function effectText(id: UpgradeId, level: number): string {
  const stats = statsFor({ ...noUpgrades(), [id]: level });
  const pattern = THROW_PATTERNS[level];
  switch (id) {
    case 'spira':
      return `${stats.spiraDamage}`;
    case 'kastarm':
      return `${Math.round(stats.throwInterval * 1000)} ms`;
    case 'flerkast': {
      const bonus = (pattern?.damageFactor ?? 1) - 1;
      return `${pattern?.spiror.length ?? 1}${bonus > 0 ? ` (+${percent(bonus)} skada)` : ''}`;
    }
    case 'rustning':
      return `${stats.maxHealth}`;
    case 'skattkista':
      return `+${percent(stats.goldFactor - 1)}`;
    case 'hovar':
      return `${stats.speed}`;
    case 'horn':
      return `${stats.hornDamage}`;
    case 'uthallighet':
      return `${decimal.format(stats.hornCooldown)} s`;
    case 'pals':
      return decimal.format(START.obstacleDamage * stats.obstacleDamageFactor);
    case 'magnetklocka':
      return `${stats.pickupRange}`;
  }
}
