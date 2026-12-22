import { CONTROLS, type Action } from '../config/controls';

export interface Point {
  x: number;
  y: number;
}

export interface Rect extends Point {
  w: number;
  h: number;
}

/** Allt som hänt sedan förra bildrutan. */
export interface FrameInput {
  /** Riktning från tangenter och spak, som mest längden 1. */
  move: Point;
  /** Hur långt fingret har dragits, i spelpixlar. */
  drag: Point;
  horn: boolean;
  pause: boolean;
  confirm: boolean;
  back: boolean;
  /** Ett steg i en meny: -1, 0 eller 1. */
  nav: Point;
  tap: Point | null;
}

export function inside(rect: Rect, point: Point): boolean {
  return (
    point.x >= rect.x && point.x < rect.x + rect.w && point.y >= rect.y && point.y < rect.y + rect.h
  );
}

/** Tar bort skakningar i mitten av spaken och begränsar längden till 1. */
export function stickToMove(x: number, y: number, deadZone: number): Point {
  const length = Math.hypot(x, y);
  if (length <= deadZone) return { x: 0, y: 0 };
  const strength = Math.min(1, (length - deadZone) / (1 - deadZone));
  return { x: (x / length) * strength, y: (y / length) * strength };
}

function limit(point: Point): Point {
  const length = Math.hypot(point.x, point.y);
  return length > 1 ? { x: point.x / length, y: point.y / length } : point;
}

interface PadSnapshot {
  axes: readonly number[];
  buttons: readonly boolean[];
}

interface InputOptions {
  surface: HTMLElement;
  /** Räknar om en punkt på sidan till en punkt i spelet. */
  toGame: (clientX: number, clientY: number) => Point;
  readPad?: () => PadSnapshot | null;
}

function readBrowserPad(): PadSnapshot | null {
  if (typeof navigator.getGamepads !== 'function') return null;
  const pad = navigator.getGamepads().find((candidate) => candidate?.connected);
  return pad ? { axes: pad.axes, buttons: pad.buttons.map((button) => button.pressed) } : null;
}

/**
 * Samlar tangentbord, pekskärm och handkontroll till ett läge per bildruta.
 * Lyssnar på hela sidan, så att fingret kan dras även utanför spelytan.
 */
export class InputSystem {
  /** Hornstötsknappens yta. Tryck där styr inte älgen. */
  hornZone: Rect | null = null;
  /** Sant när spelaren senast använde pekskärm. */
  touchUsed = false;

  private readonly held = new Set<string>();
  private readonly pressed = new Set<Action>();
  private readonly drag: Point = { x: 0, y: 0 };
  private readonly downAt = new Map<number, Point>();
  private dragPointer: number | null = null;
  private lastDrag: Point = { x: 0, y: 0 };
  /** Tryck som väntar på att hanteras, ett per bildruta. */
  private taps: Point[] = [];
  private padBefore: PadSnapshot = { axes: [], buttons: [] };
  private readonly toGame: InputOptions['toGame'];
  private readonly readPad: () => PadSnapshot | null;

  constructor({ surface, toGame, readPad = readBrowserPad }: InputOptions) {
    this.toGame = toGame;
    this.readPad = readPad;

    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    window.addEventListener('keyup', (event) => this.held.delete(event.code));
    window.addEventListener('blur', () => this.reset());
    document.addEventListener('visibilitychange', () => this.reset());

    surface.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    window.addEventListener('pointermove', (event) => this.onPointerMove(event));
    window.addEventListener('pointerup', (event) => this.onPointerUp(event, true));
    window.addEventListener('pointercancel', (event) => this.onPointerUp(event, false));

    // Stoppar zoom, textmarkering och långtrycksmenyer under spelet.
    for (const name of ['gesturestart', 'dblclick', 'contextmenu', 'selectstart']) {
      surface.addEventListener(name, (event) => event.preventDefault());
    }
    surface.addEventListener('touchmove', (event) => event.preventDefault(), { passive: false });
  }

  /** Hämtar läget och nollställer allt som bara gäller en bildruta. */
  poll(): FrameInput {
    const { pad: map } = CONTROLS;
    const pad = this.readPad() ?? { axes: [], buttons: [] };
    const before = this.padBefore;
    this.padBefore = pad;
    const padDown = (index: number): boolean => pad.buttons[index] === true;
    const padPressed = (index: number): boolean => padDown(index) && before.buttons[index] !== true;
    const axisStep = (index: number, negative: number, positive: number): number => {
      const now = pad.axes[index] ?? 0;
      const was = before.axes[index] ?? 0;
      const moved = Math.abs(now) >= map.menuThreshold && Math.abs(was) < map.menuThreshold;
      if (moved) return Math.sign(now);
      return Number(padPressed(positive)) - Number(padPressed(negative));
    };

    const stick = stickToMove(pad.axes[0] ?? 0, pad.axes[1] ?? 0, map.deadZone);
    const keyX = Number(this.isHeld('right')) - Number(this.isHeld('left'));
    const keyY = Number(this.isHeld('down')) - Number(this.isHeld('up'));
    const padX = Number(padDown(map.right)) - Number(padDown(map.left));
    const padY = Number(padDown(map.down)) - Number(padDown(map.up));

    const pressed = (action: Action): number => Number(this.pressed.has(action));
    const frame: FrameInput = {
      move: limit({ x: stick.x + keyX + padX, y: stick.y + keyY + padY }),
      drag: { x: this.drag.x, y: this.drag.y },
      horn: this.pressed.has('horn') || padPressed(map.horn),
      pause: this.pressed.has('pause') || padPressed(map.pause),
      confirm: this.pressed.has('confirm') || padPressed(map.confirm),
      back: this.pressed.has('back') || padPressed(map.back),
      nav: {
        x: Math.sign(pressed('right') - pressed('left') + axisStep(0, map.left, map.right)),
        y: Math.sign(pressed('down') - pressed('up') + axisStep(1, map.up, map.down)),
      },
      tap: this.taps.shift() ?? null,
    };
    this.pressed.clear();
    this.drag.x = 0;
    this.drag.y = 0;
    return frame;
  }

  /** Glömmer allt, till exempel när en ny scen tar över. */
  reset(): void {
    this.held.clear();
    this.downAt.clear();
    this.dragPointer = null;
    this.taps = [];
    this.poll();
  }

  private isHeld(action: Action): boolean {
    return CONTROLS.keys[action].some((code) => this.held.has(code));
  }

  private onKeyDown(event: KeyboardEvent): void {
    // Textfält i dialogrutor ska fungera som vanligt.
    if (event.target instanceof HTMLElement && event.target.closest('dialog')) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    let used = false;
    for (const action of Object.keys(CONTROLS.keys) as Action[]) {
      if (!(CONTROLS.keys[action] as readonly string[]).includes(event.code)) continue;
      used = true;
      const step = ['left', 'right', 'up', 'down'].includes(action);
      if (!event.repeat || step) this.pressed.add(action);
    }
    if (!used) return;
    this.held.add(event.code);
    this.touchUsed = false;
    event.preventDefault();
  }

  private onPointerDown(event: PointerEvent): void {
    if (event.target instanceof HTMLElement && event.target.closest('dialog')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.touchUsed = event.pointerType !== 'mouse';
    const point = this.toGame(event.clientX, event.clientY);
    if (this.hornZone && inside(this.hornZone, point)) {
      this.pressed.add('horn');
      return;
    }
    this.downAt.set(event.pointerId, point);
    if (this.dragPointer === null) {
      this.dragPointer = event.pointerId;
      this.lastDrag = point;
    }
  }

  private onPointerMove(event: PointerEvent): void {
    if (event.pointerId !== this.dragPointer) return;
    const point = this.toGame(event.clientX, event.clientY);
    this.drag.x += (point.x - this.lastDrag.x) * CONTROLS.touch.dragScale;
    this.drag.y += (point.y - this.lastDrag.y) * CONTROLS.touch.dragScale;
    this.lastDrag = point;
  }

  private onPointerUp(event: PointerEvent, finished: boolean): void {
    const start = this.downAt.get(event.pointerId);
    this.downAt.delete(event.pointerId);
    if (event.pointerId === this.dragPointer) this.dragPointer = null;
    if (!start || !finished) return;
    const end = this.toGame(event.clientX, event.clientY);
    if (Math.hypot(end.x - start.x, end.y - start.y) <= CONTROLS.touch.tapSlop)
      this.taps.push(start);
  }
}
