const SCRIPT = `${import.meta.env.BASE_URL}sw.js`;

/**
 * Sparar hela spelet i webbläsaren, så att det fungerar utan nätverk.
 * Anropas när första banan är laddad, så att nedladdningen inte konkurrerar med starten.
 */
export async function saveForOffline(): Promise<void> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register(SCRIPT, { scope: import.meta.env.BASE_URL });
  } catch {
    // Till exempel i privata fönster. Spelet fungerar ändå så länge det finns nätverk.
  }
}
