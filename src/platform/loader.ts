import Phaser from 'phaser';
import { ASSET_GROUPS, type AssetGroup, type AssetGroupId } from '../assets/manifest';

interface Entry {
  status: 'väntar' | 'laddar' | 'klar' | 'fel';
  progress: number;
  waiters: { resolve: () => void; reject: (error: Error) => void }[];
}

/**
 * Laddar en grupp i taget med Phasers laddare. Scenen måste finnas kvar hela tiden,
 * så att en nedladdning inte avbryts när spelaren byter skärm.
 */
export class AssetLoader {
  private readonly scene: Phaser.Scene;
  private readonly entries = new Map<AssetGroupId, Entry>();
  private readonly queue: AssetGroupId[] = [];
  private busy = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  isLoaded(id: AssetGroupId): boolean {
    return this.entries.get(id)?.status === 'klar';
  }

  /** Hur stor del av gruppen som är hämtad, från 0 till 1. */
  progress(id: AssetGroupId): number {
    return this.entries.get(id)?.progress ?? 0;
  }

  /** Laddar gruppen. Ett nytt anrop efter ett fel försöker igen med det som saknas. */
  load(id: AssetGroupId, urgent = false): Promise<void> {
    let entry = this.entries.get(id);
    if (entry?.status === 'klar') return Promise.resolve();
    if (!entry || entry.status === 'fel') {
      entry = { status: 'väntar', progress: 0, waiters: [] };
      this.entries.set(id, entry);
      this.queue.push(id);
    }
    if (urgent && entry.status === 'väntar') {
      this.queue.splice(this.queue.indexOf(id), 1);
      this.queue.unshift(id);
    }
    const { waiters } = entry;
    const result = new Promise<void>((resolve, reject) => waiters.push({ resolve, reject }));
    this.next();
    return result;
  }

  private next(): void {
    if (this.busy) return;
    const id = this.queue.shift();
    const entry = id && this.entries.get(id);
    if (!id || !entry) return;
    this.busy = true;
    entry.status = 'laddar';
    this.fetch(id, entry, (failed) => {
      this.busy = false;
      entry.status = failed.length === 0 ? 'klar' : 'fel';
      const error = new Error(`Kunde inte ladda: ${failed.join(', ')}`);
      for (const { resolve, reject } of entry.waiters.splice(0)) {
        if (failed.length === 0) resolve();
        else reject(error);
      }
      this.next();
    });
  }

  private fetch(id: AssetGroupId, entry: Entry, done: (failed: string[]) => void): void {
    const { load } = this.scene;
    this.addMissing(ASSET_GROUPS[id]);
    const failed: string[] = [];
    const progress = (part: number): void => void (entry.progress = part);
    const fail = (file: Phaser.Loader.File): void => void failed.push(file.key);
    load.on(Phaser.Loader.Events.PROGRESS, progress);
    load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, fail);
    load.once(Phaser.Loader.Events.COMPLETE, () => {
      load.off(Phaser.Loader.Events.PROGRESS, progress);
      load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, fail);
      done(failed);
    });
    load.start();
  }

  private addMissing(group: AssetGroup): void {
    const { load, textures, cache } = this.scene;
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
  }
}
