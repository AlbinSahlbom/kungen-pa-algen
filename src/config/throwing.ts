export interface ThrowPattern {
  /** Varje spiras vinkel i grader från rakt fram, och förskjutning i sidled. */
  spiror: readonly { angle: number; offsetX: number }[];
  damageFactor: number;
}

const straight = (...offsets: number[]) => offsets.map((offsetX) => ({ angle: 0, offsetX }));
const fan = (...angles: number[]) => angles.map((angle) => ({ angle, offsetX: angle / 3 }));

/** Kastmönster för flerkastets nivåer 0 till 5. */
export const THROW_PATTERNS: readonly ThrowPattern[] = [
  { spiror: straight(0), damageFactor: 1 },
  { spiror: straight(-6, 6), damageFactor: 1 },
  { spiror: fan(-7, 0, 7), damageFactor: 1 },
  { spiror: fan(-13, 0, 13), damageFactor: 1.2 },
  { spiror: fan(-15, -5, 5, 15), damageFactor: 1.2 },
  { spiror: fan(-20, -10, 0, 10, 20), damageFactor: 1.2 },
];
