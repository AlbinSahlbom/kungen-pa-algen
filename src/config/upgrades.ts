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
/** Varje nivå kostar så här många gånger mer än den förra. */
export const PRICE_FACTOR = 2.5;
/** Priserna avrundas till jämna steg. */
export const PRICE_STEP = 5;

export const UPGRADES: Record<UpgradeId, UpgradeDef> = {
  spira: { owner: 'kungen', name: 'Spira', label: 'Skada', basePrice: 60 },
  kastarm: { owner: 'kungen', name: 'Kastarm', label: 'Tid mellan kast', basePrice: 75 },
  flerkast: { owner: 'kungen', name: 'Flerkast', label: 'Spiror per kast', basePrice: 350 },
  rustning: { owner: 'kungen', name: 'Rustning', label: 'Hälsa', basePrice: 60 },
  skattkista: { owner: 'kungen', name: 'Skattkista', label: 'Guld', basePrice: 90 },
  hovar: { owner: 'algen', name: 'Hovar', label: 'Fart', basePrice: 75 },
  horn: { owner: 'algen', name: 'Horn', label: 'Hornstötens skada', basePrice: 75 },
  uthallighet: { owner: 'algen', name: 'Uthållighet', label: 'Återladdning', basePrice: 60 },
  pals: { owner: 'algen', name: 'Päls', label: 'Skada från hinder', basePrice: 60 },
  magnetklocka: { owner: 'algen', name: 'Magnetklocka', label: 'Räckvidd för mynt', basePrice: 50 },
};

export type UpgradeLevels = Record<UpgradeId, number>;

export function noUpgrades(): UpgradeLevels {
  return Object.fromEntries(UPGRADE_IDS.map((id) => [id, 0])) as UpgradeLevels;
}
