const SCRIPT = `${import.meta.env.BASE_URL}sw.js`;
/** Kortaste tid mellan två kontroller av om det finns en ny version, i millisekunder. */
const CHECK_EVERY = 5 * 60 * 1000;

/**
 * Sparar hela spelet i webbläsaren, så att det fungerar utan nätverk, och håller reda på
 * om en ny version har laddats ner. Den nya versionen tas i bruk först när spelaren väljer det.
 */
export class OfflineGame {
  /** En nerladdad version som sidan inte använder än. */
  private next: ServiceWorker | null = null;
  private registration: ServiceWorkerRegistration | null = null;
  private checkedAt = 0;

  get updateReady(): boolean {
    return this.next !== null;
  }

  /** Anropas när första banan är laddad, så att nedladdningen inte konkurrerar med starten. */
  async start(): Promise<void> {
    if (!import.meta.env.PROD || this.registration || !('serviceWorker' in navigator)) return;
    try {
      const { serviceWorker } = navigator;
      const scope = import.meta.env.BASE_URL;
      this.registration = await serviceWorker.register(SCRIPT, { scope });
      this.checkedAt = performance.now();
    } catch {
      // Till exempel i privata fönster. Spelet fungerar ändå så länge det finns nätverk.
      return;
    }
    const { registration } = this;
    if (registration.active) this.next = registration.waiting;
    this.follow(registration.installing);
    registration.addEventListener('updatefound', () => this.follow(registration.installing));
  }

  /** Frågar om det finns en ny version. Gör ingenting utan nätverk. */
  check(): void {
    if (!this.registration || performance.now() - this.checkedAt < CHECK_EVERY) return;
    this.checkedAt = performance.now();
    this.registration.update().catch(() => undefined);
  }

  /** Byter till den nya versionen och laddar om sidan. */
  applyUpdate(): void {
    const { next } = this;
    if (!next) return;
    // Vid spelarens allra första besök tar den nya versionen över utan att vänta.
    if (next.state !== 'installed') {
      window.location.reload();
      return;
    }
    next.addEventListener('statechange', () => {
      if (next.state === 'activated') window.location.reload();
    });
    next.postMessage({ type: 'SKIP_WAITING' });
  }

  private follow(worker: ServiceWorker | null): void {
    // Första gången finns ingen äldre version att byta från.
    if (!worker || !this.registration?.active) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') this.next = worker;
      if (worker.state === 'redundant' && this.next === worker) this.next = null;
    });
  }
}
