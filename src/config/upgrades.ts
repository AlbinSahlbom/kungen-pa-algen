export const UPGRADE_IDS = [
  'spira',
  'kastarm',
  'flerkast',
  'rustning',
  'skattkista',
  'hovar',
  'horn',
  'uthallighet',
  'pals',
  'magnetklocka',
] as const;

export type UpgradeId = (typeof UPGRADE_IDS)[number];

export interface UpgradeDef {
  owner: 'kungen' | 'algen';
  name: string;
  /** Vad uppgraderingen påverkar, i klartext för spelaren. */
  label: string;
  basePrice: number;
}

export const MAX_UPGRADE_LEVEL = 5;
export const PRICE_FACTOR = 2;

export const UPGRADES: Record<UpgradeId, UpgradeDef> = {
  spira: { owner: 'kungen', name: 'Spira', label: 'Skada', basePrice: 40 },
  kastarm: { owner: 'kungen', name: 'Kastarm', label: 'Tid mellan kast', basePrice: 50 },
  flerkast: { owner: 'kungen', name: 'Flerkast', label: 'Spiror per kast', basePrice: 300 },
  rustning: { owner: 'kungen', name: 'Rustning', label: 'Hälsa', basePrice: 40 },
  skattkista: { owner: 'kungen', name: 'Skattkista', label: 'Guld', basePrice: 60 },
  hovar: { owner: 'algen', name: 'Hovar', label: 'Fart', basePrice: 50 },
  horn: { owner: 'algen', name: 'Horn', label: 'Hornstötens skada', basePrice: 50 },
  uthallighet: { owner: 'algen', name: 'Uthållighet', label: 'Återladdning', basePrice: 40 },
  pals: { owner: 'algen', name: 'Päls', label: 'Skada från hinder', basePrice: 40 },
  magnetklocka: { owner: 'algen', name: 'Magnetklocka', label: 'Räckvidd för mynt', basePrice: 30 },
};

export type UpgradeLevels = Record<UpgradeId, number>;

export function noUpgrades(): UpgradeLevels {
  return Object.fromEntries(UPGRADE_IDS.map((id) => [id, 0])) as UpgradeLevels;
}
