import { defaultSave, readSave, type SaveData } from './saveData';

export const SAVE_KEY = 'kungen-pa-algen:sparning';

type StorageSource = () => Pick<Storage, 'getItem' | 'setItem'>;

/** Läser och skriver sparad data. Fungerar även när webbläsaren saknar lagring. */
export class SaveStore {
  data: SaveData = defaultSave();
  /** Falskt när webbläsaren inte låter spelet spara. */
  available = true;
  private readonly source: StorageSource;

  constructor(source: StorageSource = () => window.localStorage) {
    this.source = source;
    let text: string | null = null;
    try {
      text = source().getItem(SAVE_KEY);
    } catch {
      this.available = false;
    }
    if (text !== null) {
      try {
        this.data = readSave(JSON.parse(text)) ?? defaultSave();
      } catch {
        this.data = defaultSave();
      }
    }
    // Skriv direkt, så att det märks redan i titeln om lagringen är full eller avstängd.
    this.persist();
  }

  persist(): boolean {
    try {
      this.source().setItem(SAVE_KEY, JSON.stringify(this.data));
      this.available = true;
    } catch {
      this.available = false;
    }
    return this.available;
  }

  /** Ändrar datan och sparar direkt. */
  update(change: (data: SaveData) => void): boolean {
    change(this.data);
    return this.persist();
  }
}
