// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { InputSystem, stickToMove } from '../../src/systems/input';

let pad: { axes: number[]; buttons: boolean[] } | null = null;
let input: InputSystem;
let surface: HTMLElement;

function key(type: 'keydown' | 'keyup', code: string): void {
  window.dispatchEvent(new KeyboardEvent(type, { code }));
}

function pointer(type: string, pointerId: number, clientX: number, clientY: number): void {
  const target = type === 'pointerdown' ? surface : window;
  const init = { pointerId, clientX, clientY, pointerType: 'touch', bubbles: true };
  target.dispatchEvent(new PointerEvent(type, init));
}

beforeEach(() => {
  pad = null;
  surface = document.createElement('div');
  document.body.replaceChildren(surface);
  input = new InputSystem({ surface, toGame: (x, y) => ({ x, y }), readPad: () => pad });
});

describe('tangentbord', () => {
  it.each([
    ['ArrowLeft', -1, 0],
    ['KeyD', 1, 0],
    ['KeyW', 0, -1],
    ['ArrowDown', 0, 1],
  ])('%s ger rörelse', (code, x, y) => {
    key('keydown', code);
    expect(input.poll().move).toEqual({ x, y });
    key('keyup', code);
    expect(input.poll().move).toEqual({ x: 0, y: 0 });
  });

  it('går inte fortare på diagonalen', () => {
    key('keydown', 'KeyW');
    key('keydown', 'KeyD');
    const { move } = input.poll();
    expect(Math.hypot(move.x, move.y)).toBeCloseTo(1);
  });

  it('ger hornstöt och paus en gång per tryck', () => {
    key('keydown', 'Space');
    key('keydown', 'Escape');
    expect(input.poll()).toMatchObject({ horn: true, pause: true });
    expect(input.poll()).toMatchObject({ horn: false, pause: false });
  });
});

describe('pekskärm', () => {
  it('drar älgen relativt fingret', () => {
    pointer('pointerdown', 1, 50, 300);
    pointer('pointermove', 1, 60, 296);
    const { drag } = input.poll();
    expect(drag.x).toBeGreaterThan(0);
    expect(drag.y).toBeLessThan(0);
    expect(input.poll().drag).toEqual({ x: 0, y: 0 });
  });

  it('låter ett andra finger göra hornstöt under tiden', () => {
    input.hornZone = { x: 180, y: 340, w: 60, h: 60 };
    pointer('pointerdown', 1, 50, 300);
    pointer('pointerdown', 2, 200, 360);
    pointer('pointermove', 1, 70, 300);
    const frame = input.poll();
    expect(frame.horn).toBe(true);
    expect(frame.drag.x).toBeGreaterThan(0);
  });

  it('skiljer på tryck och drag', () => {
    pointer('pointerdown', 1, 50, 50);
    pointer('pointerup', 1, 52, 51);
    expect(input.poll().tap).toEqual({ x: 50, y: 50 });
    pointer('pointerdown', 1, 50, 50);
    pointer('pointerup', 1, 150, 51);
    expect(input.poll().tap).toBeNull();
  });
});

describe('handkontroll', () => {
  it('styr med spak och styrkors', () => {
    pad = { axes: [1, 0], buttons: [] };
    expect(input.poll().move.x).toBeCloseTo(1);
    pad = { axes: [0, 0], buttons: [] };
    pad.buttons[12] = true;
    expect(input.poll().move.y).toBe(-1);
  });

  it('ger hornstöt med nedre knappen och paus med Start', () => {
    const buttons: boolean[] = [];
    buttons[0] = true;
    buttons[9] = true;
    pad = { axes: [], buttons };
    expect(input.poll()).toMatchObject({ horn: true, pause: true });
    expect(input.poll()).toMatchObject({ horn: false, pause: false });
  });

  it('ignorerar små utslag', () => {
    expect(stickToMove(0.1, 0.1, 0.25)).toEqual({ x: 0, y: 0 });
  });
});
