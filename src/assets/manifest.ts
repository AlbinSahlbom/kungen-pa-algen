import bakgrundKarta from './genererat/bakgrund-karta.png';
import bakgrundStall from './genererat/bakgrund-stall.png';
import bakgrundTitel from './genererat/bakgrund-titel.png';
import bana1Kant from './genererat/bana1-kant.png';
import bana1Krontak from './genererat/bana1-krontak.png';
import bana1Mark from './genererat/bana1-mark.png';
import bana1Data from './genererat/bana1.json?url';
import bana1 from './genererat/bana1.png';
import grundData from './genererat/grund.json?url';
import grund from './genererat/grund.png';
import logotyp from './genererat/logotyp.png';
import testljud from './genererat/testljud.wav';
import typsnittData from './genererat/typsnitt.xml?url';
import typsnittGra from './genererat/typsnitt-gra.png';
import typsnittGron from './genererat/typsnitt-gron.png';
import typsnittGuld from './genererat/typsnitt-guld.png';
import typsnittRod from './genererat/typsnitt-rod.png';
import typsnittVit from './genererat/typsnitt-vit.png';

interface ImageWithData {
  image: string;
  data: string;
}

/** Resurser som laddas tillsammans. Nyckeln är namnet som spelet använder. */
export interface AssetGroup {
  images?: Record<string, string>;
  atlases?: Record<string, ImageWithData>;
  fonts?: Record<string, ImageWithData>;
  audio?: Record<string, string>;
}

/** `grund` behövs överallt. Därefter finns en grupp per bana. */
export const ASSET_GROUPS = {
  grund: {
    images: {
      'bakgrund-karta': bakgrundKarta,
      'bakgrund-stall': bakgrundStall,
      'bakgrund-titel': bakgrundTitel,
      logotyp,
    },
    atlases: { grund: { image: grund, data: grundData } },
    fonts: {
      'typsnitt-vit': { image: typsnittVit, data: typsnittData },
      'typsnitt-guld': { image: typsnittGuld, data: typsnittData },
      'typsnitt-rod': { image: typsnittRod, data: typsnittData },
      'typsnitt-gra': { image: typsnittGra, data: typsnittData },
      'typsnitt-gron': { image: typsnittGron, data: typsnittData },
    },
    audio: { testljud },
  },
  bana1: {
    images: { 'bana1-mark': bana1Mark, 'bana1-kant': bana1Kant, 'bana1-krontak': bana1Krontak },
    atlases: { bana1: { image: bana1, data: bana1Data } },
  },
} satisfies Record<string, AssetGroup>;

export type AssetGroupId = keyof typeof ASSET_GROUPS;
