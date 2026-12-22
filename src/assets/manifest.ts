import bakgrundKarta from './genererat/bakgrund-karta.png';
import bakgrundStall from './genererat/bakgrund-stall.png';
import bakgrundTitel from './genererat/bakgrund-titel.png';
import bana1Kant from './genererat/bana1-kant.png';
import bana1Krontak from './genererat/bana1-krontak.png';
import bana1Mark from './genererat/bana1-mark.png';
import bana1Data from './genererat/bana1.json?url';
import bana1 from './genererat/bana1.png';
import bana2Dimma from './genererat/bana2-dimma.png';
import bana2Kant from './genererat/bana2-kant.png';
import bana2Krontak from './genererat/bana2-krontak.png';
import bana2Mark from './genererat/bana2-mark.png';
import bana2Data from './genererat/bana2.json?url';
import bana2 from './genererat/bana2.png';
import bana3Mark from './genererat/bana3-mark.png';
import bana3Kant from './genererat/bana3-kant.png';
import bana3Krontak from './genererat/bana3-krontak.png';
import bana3Skum from './genererat/bana3-skum.png';
import bana3Data from './genererat/bana3.json?url';
import bana3 from './genererat/bana3.png';
import bana4Mark from './genererat/bana4-mark.png';
import bana4Kant from './genererat/bana4-kant.png';
import bana4Krontak from './genererat/bana4-krontak.png';
import bana4Data from './genererat/bana4.json?url';
import bana4 from './genererat/bana4.png';
import grundData from './genererat/grund.json?url';
import grund from './genererat/grund.png';
import logotyp from './genererat/logotyp.png';
import ljudIsbrott from './genererat/ljud-isbrott.wav';
import ljudKast from './genererat/ljud-kast.wav';
import ljudTraff from './genererat/ljud-traff.wav';
import ljudBesegrad from './genererat/ljud-besegrad.wav';
import ljudMynt from './genererat/ljud-mynt.wav';
import ljudHornstot from './genererat/ljud-hornstot.wav';
import ljudKross from './genererat/ljud-kross.wav';
import ljudSkada from './genererat/ljud-skada.wav';
import ljudVarning from './genererat/ljud-varning.wav';
import ljudForemal from './genererat/ljud-foremal.wav';
import ljudKop from './genererat/ljud-kop.wav';
import ljudNekad from './genererat/ljud-nekad.wav';
import ljudDod from './genererat/ljud-dod.wav';
import ljudPlask from './genererat/ljud-plask.wav';
import ljudSeger from './genererat/ljud-seger.wav';
import musikBana1 from './genererat/musik-bana1.mp3';
import musikBana2 from './genererat/musik-bana2.mp3';
import musikBana3 from './genererat/musik-bana3.mp3';
import musikBana4 from './genererat/musik-bana4.mp3';
import musikBoss from './genererat/musik-boss.mp3';
import musikStall from './genererat/musik-stall.mp3';
import musikTitel from './genererat/musik-titel.mp3';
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
    audio: {
      'musik-titel': musikTitel,
      'musik-stall': musikStall,
      'ljud-kast': ljudKast,
      'ljud-traff': ljudTraff,
      'ljud-besegrad': ljudBesegrad,
      'ljud-mynt': ljudMynt,
      'ljud-hornstot': ljudHornstot,
      'ljud-kross': ljudKross,
      'ljud-skada': ljudSkada,
      'ljud-varning': ljudVarning,
      'ljud-foremal': ljudForemal,
      'ljud-kop': ljudKop,
      'ljud-nekad': ljudNekad,
      'ljud-dod': ljudDod,
      'ljud-plask': ljudPlask,
      'ljud-isbrott': ljudIsbrott,
      'ljud-seger': ljudSeger,
    },
  },
  bana1: {
    images: { 'bana1-mark': bana1Mark, 'bana1-kant': bana1Kant, 'bana1-krontak': bana1Krontak },
    audio: { 'musik-bana1': musikBana1, 'musik-boss': musikBoss },
    atlases: { bana1: { image: bana1, data: bana1Data } },
  },
  bana2: {
    images: {
      'bana2-mark': bana2Mark,
      'bana2-kant': bana2Kant,
      'bana2-krontak': bana2Krontak,
      'bana2-dimma': bana2Dimma,
    },
    audio: { 'musik-bana2': musikBana2 },
    atlases: { bana2: { image: bana2, data: bana2Data } },
  },
  bana3: {
    images: {
      'bana3-mark': bana3Mark,
      'bana3-kant': bana3Kant,
      'bana3-krontak': bana3Krontak,
      'bana3-skum': bana3Skum,
    },
    audio: { 'musik-bana3': musikBana3 },
    atlases: { bana3: { image: bana3, data: bana3Data } },
  },
  bana4: {
    images: {
      'bana4-mark': bana4Mark,
      'bana4-kant': bana4Kant,
      'bana4-krontak': bana4Krontak,
    },
    audio: { 'musik-bana4': musikBana4 },
    atlases: { bana4: { image: bana4, data: bana4Data } },
  },
} satisfies Record<string, AssetGroup>;

export type AssetGroupId = keyof typeof ASSET_GROUPS;
