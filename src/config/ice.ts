/** På hal is tar det tid för älgen att få upp fart, stanna och vända. */
export const ICE = {
  /** Sekunder från stillastående till full fart. Lika lång tid tar det att stanna. */
  secondsToFullSpeed: 0.4,
  /** Med fingret: fart per pixel som är kvar till målet. */
  dragPull: 3.6,
} as const;

/** Vakar syns först som sprickor och öppnas sedan. Bara hovarna kan trampa i dem. */
export const HOLE = {
  sizes: {
    stor: { halfW: 27, halfH: 12 },
    liten: { halfW: 17, halfH: 8 },
  },
  /** Isen brister på den här höjden på skärmen, alltid ovanför området där älgen kan vara. */
  openY: 112,
  /** Sprickorna växer när det är så här långt kvar tills isen brister, i pixlar. */
  growBefore: 45,
  hoofOffsetY: 16,
} as const;

export type HoleSize = keyof typeof HOLE.sizes;
