import Phaser from 'phaser';
import { ASSET_GROUPS, type AssetGroup, type AssetGroupId } from '../assets/manifest';

const loaded = new Set<AssetGroupId>();

export function isLoaded(id: AssetGroupId): boolean {
  return loaded.has(id);
}

/**
 * Laddar en grupp med Phasers laddare. Redan hämtade filer hoppas över,
 * så ett nytt försök efter ett fel hämtar bara det som saknas.
 */
export function loadGroup(
  scene: Phaser.Scene,
  id: AssetGroupId,
  onProgress?: (part: number) => void,
): Promise<void> {
  if (loaded.has(id)) return Promise.resolve();
  const group: AssetGroup = ASSET_GROUPS[id];
  const { load, textures, cache } = scene;

  for (const [key, url] of Object.entries(group.images ?? {})) {
    if (!textures.exists(key)) load.image(key, url);
  }
  for (const [key, { image, data }] of Object.entries(group.atlases ?? {})) {
    if (!textures.exists(key)) load.atlas(key, image, data);
  }
  for (const [key, { image, data }] of Object.entries(group.fonts ?? {})) {
    if (!cache.bitmapFont.exists(key)) load.bitmapFont(key, image, data);
  }
  for (const [key, url] of Object.entries(group.audio ?? {})) {
    if (!cache.audio.exists(key)) load.audio(key, url);
  }

  return new Promise((resolve, reject) => {
    const failed: string[] = [];
    const progress = (part: number): void => onProgress?.(part);
    const fail = (file: Phaser.Loader.File): void => void failed.push(file.key);
    load.on(Phaser.Loader.Events.PROGRESS, progress);
    load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, fail);
    load.once(Phaser.Loader.Events.COMPLETE, () => {
      load.off(Phaser.Loader.Events.PROGRESS, progress);
      load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, fail);
      if (failed.length > 0) {
        reject(new Error(`Kunde inte ladda: ${failed.join(', ')}`));
        return;
      }
      loaded.add(id);
      resolve();
    });
    load.start();
  });
}
