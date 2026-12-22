import { describe, expect, it } from 'vitest';
import { computeZoom } from '../../src/platform/scaling';

describe('computeZoom', () => {
  it('väljer heltalsskala på en vanlig datorskärm', () => {
    expect(computeZoom(1920, 950, 1)).toBe(2);
    expect(computeZoom(1920, 1300, 1)).toBe(3);
  });

  it('fyller bredden på en tät mobilskärm', () => {
    expect(computeZoom(390, 844, 3) * 240).toBeCloseTo(390);
  });

  it('krymper när skärmen är mindre än spelytan', () => {
    expect(computeZoom(120, 400, 1)).toBe(0.5);
  });

  it('klarar en yta utan storlek', () => {
    expect(computeZoom(0, 0, 1)).toBe(1);
  });
});
