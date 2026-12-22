/** Objekt som återanvänds i stället för att skapas om. */
export interface Pooled {
  active: boolean;
}

export class Pool<T extends Pooled> {
  readonly items: T[] = [];
  private readonly create: () => T;

  constructor(create: () => T) {
    this.create = create;
  }

  /** Ger ett ledigt objekt. Anroparen måste sätta alla värden. */
  take(): T {
    let item = this.items.find((candidate) => !candidate.active);
    if (!item) {
      item = this.create();
      this.items.push(item);
    }
    item.active = true;
    return item;
  }

  each(action: (item: T) => void): void {
    for (const item of this.items) if (item.active) action(item);
  }

  get activeCount(): number {
    return this.items.reduce((sum, item) => sum + Number(item.active), 0);
  }

  clear(): void {
    for (const item of this.items) item.active = false;
  }
}
