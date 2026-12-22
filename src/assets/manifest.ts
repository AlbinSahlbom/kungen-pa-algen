import testbild from './genererat/testbild.png';
import testljud from './genererat/testljud.wav';

/** Resurser som laddas tillsammans. Nyckeln är namnet som spelet använder. */
export interface AssetGroup {
  images?: Record<string, string>;
  atlases?: Record<string, { image: string; data: string }>;
  audio?: Record<string, string>;
}

/** `grund` behövs överallt. Därefter finns en grupp per bana. */
export const ASSET_GROUPS = {
  grund: { images: { testbild }, audio: { testljud } },
  bana1: {},
} satisfies Record<string, AssetGroup>;

export type AssetGroupId = keyof typeof ASSET_GROUPS;
