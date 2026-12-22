import { describe, expect, it, vi } from 'vitest';
import { Meny, neighbour } from '../../src/scenes/ui/Meny';

const RECTS = [
  { x: 0, y: 0, w: 50, h: 20 },
  { x: 60, y: 0, w: 50, h: 20 },
  { x: 0, y: 30, w: 50, h: 20 },
  { x: 60, y: 30, w: 50, h: 20 },
];
const NOTHING = {
  move: { x: 0, y: 0 },
  drag: { x: 0, y: 0 },
  horn: false,
  pause: false,
  confirm: false,
  back: false,
  nav: { x: 0, y: 0 },
  tap: null,
};

function menu(selectFirst = false) {
  const activate = vi.fn();
  const meny = new Meny();
  meny.set(
    RECTS.map((rect, i) => ({
      rect,
      selectFirst,
      draw: () => undefined,
      activate: () => activate(i),
    })),
  );
  return { meny, activate };
}

describe('menyer', () => {
  it('hittar grannen i rätt riktning', () => {
    expect(neighbour(RECTS, 0, { x: 1, y: 0 })).toBe(1);
    expect(neighbour(RECTS, 0, { x: 0, y: 1 })).toBe(2);
    expect(neighbour(RECTS, 3, { x: 0, y: -1 })).toBe(1);
    expect(neighbour(RECTS, 0, { x: -1, y: 0 })).toBeNull();
  });

  it('styrs med tangenter eller handkontroll', () => {
    const { meny, activate } = menu();
    meny.update({ ...NOTHING, nav: { x: 0, y: 1 } });
    meny.update({ ...NOTHING, confirm: true });
    expect(activate).toHaveBeenCalledWith(2);
  });

  it('styrs med tryck', () => {
    const { meny, activate } = menu();
    meny.update({ ...NOTHING, tap: { x: 70, y: 5 } });
    expect(activate).toHaveBeenCalledWith(1);
    meny.update({ ...NOTHING, tap: { x: 200, y: 200 } });
    expect(activate).toHaveBeenCalledTimes(1);
  });

  it('kan kräva att man väljer innan man aktiverar', () => {
    const { meny, activate } = menu(true);
    meny.update({ ...NOTHING, tap: { x: 70, y: 5 } });
    expect(activate).not.toHaveBeenCalled();
    meny.update({ ...NOTHING, tap: { x: 70, y: 5 } });
    expect(activate).toHaveBeenCalledWith(1);
  });
});
