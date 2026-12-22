/** Gyttja sänker älgens fart så länge den står i den. Hornstöten påverkas inte. */
export const MUD = {
  speedFactor: 0.5,
  sizes: {
    stor: { halfW: 36, halfH: 15 },
    liten: { halfW: 23, halfH: 10 },
  },
  /** Älgens hovar, räknat från dess mitt. */
  hoofOffsetY: 16,
} as const;

export type MudSize = keyof typeof MUD.sizes;

/** Dimman döljer allt utom närmast älgen. Varningar syns alltid ovanpå. */
export const FOG = {
  /** Så långt från älgen är sikten helt fri, och här är den helt borta. */
  clearRadius: 105,
  denseRadius: 165,
  /** Hur snabbt dimman tätnar och lättar, som andel per sekund. */
  changePerSecond: 0.5,
} as const;
