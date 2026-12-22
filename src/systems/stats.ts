import { START } from '../config/balance';
import { THROW_PATTERNS } from '../config/throwing';

/** Spelarens värden i en runda, efter att uppgraderingar har räknats in. */
export interface Stats {
  maxHealth: number;
  /** Skada per spira. */
  spiraDamage: number;
  throwInterval: number;
  /** Vilket kastmönster som används. Samma som flerkastets nivå. */
  throwPattern: number;
  speed: number;
  hornDamage: number;
  hornCooldown: number;
  /** Andel av skadan från hinder som går igenom. */
  obstacleDamageFactor: number;
  pickupRange: number;
  goldFactor: number;
}

export function startStats(): Stats {
  return {
    maxHealth: START.health,
    spiraDamage: START.spiraDamage,
    throwInterval: START.throwInterval,
    throwPattern: 0,
    speed: START.speed,
    hornDamage: START.hornDamage,
    hornCooldown: START.hornCooldown,
    obstacleDamageFactor: 1,
    pickupRange: START.pickupRange,
    goldFactor: 1,
  };
}

/** Skada från en enskild spira, inklusive kastmönstrets bonus. */
export function damagePerSpira(stats: Stats): number {
  return stats.spiraDamage * (THROW_PATTERNS[stats.throwPattern]?.damageFactor ?? 1);
}
