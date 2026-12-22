/** Spelets interna upplösning och skalning. */
export const DISPLAY = {
  width: 240,
  height: 400,
  background: '#0d1a17',
  /** Från den här pixeltätheten syns ojämna pixlar knappt, så då får skalan vara ett decimaltal. */
  denseScreenRatio: 2,
  /** På täta skärmar används heltalsskala ändå om den fyller minst så här stor del. */
  integerFillOnDense: 0.92,
} as const;
