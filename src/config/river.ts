/** Strömmen i forsen drar älgen i sidled. Den växlar mjukt, så att spelaren hinner märka det. */
export const FLOW = {
  /** Hur snabbt strömmen ändras, i pixlar per sekund i kvadrat. */
  changePerSecond: 45,
  /** Under den här styrkan visas inga pilar. */
  visibleFrom: 12,
  /** Så stark ström räknas som ett hinder när banans säkra väg kontrolleras. */
  strongFrom: 25,
} as const;
