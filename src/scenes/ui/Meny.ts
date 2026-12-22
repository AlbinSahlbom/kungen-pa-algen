import type { FrameInput, Point, Rect } from '../../systems/input';
import { inside } from '../../systems/input';

export interface MenuItem {
  rect: Rect;
  /** Ritar om när fokus eller innehåll har ändrats. */
  draw: (focused: boolean) => void;
  /** Körs när valet får fokus, innan menyn ritas om. */
  focus?: () => void;
  /** Bekräftat med Enter, handkontrollens knapp eller ett tryck. */
  activate: () => void;
  /** Ett tryck väljer bara, och aktiverar först om valet redan var gjort. */
  selectFirst?: boolean;
}

const center = ({ x, y, w, h }: Rect): Point => ({ x: x + w / 2, y: y + h / 2 });

/** Närmaste val i den riktning som spelaren trycker, eller null. */
export function neighbour(rects: readonly Rect[], from: number, step: Point): number | null {
  const start = rects[from];
  if (!start) return null;
  const origin = center(start);
  let best: number | null = null;
  let bestScore = Infinity;
  rects.forEach((rect, i) => {
    if (i === from) return;
    const point = center(rect);
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    const ahead = step.x !== 0 ? dx * step.x : dy * step.y;
    const aside = Math.abs(step.x !== 0 ? dy : dx);
    if (ahead <= 1) return;
    const score = ahead + aside * 2;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

/** En meny som styrs likadant med tangentbord, pekskärm och handkontroll. */
export class Meny {
  focus = 0;
  private items: MenuItem[] = [];

  get focused(): MenuItem | undefined {
    return this.items[this.focus];
  }

  set(items: MenuItem[], focus = 0): void {
    this.items = items;
    this.focus = Math.min(focus, Math.max(0, items.length - 1));
    this.redraw();
  }

  add(item: MenuItem): void {
    this.items.push(item);
    this.redraw();
  }

  redraw(): void {
    this.focused?.focus?.();
    this.items.forEach((item, i) => item.draw(i === this.focus));
  }

  /** Ger sant om spelaren flyttade eller aktiverade något. */
  update({ nav, confirm, tap }: FrameInput): boolean {
    if (tap) {
      const hit = this.items.findIndex(({ rect }) => inside(rect, tap));
      const item = this.items[hit];
      if (!item) return false;
      const already = hit === this.focus;
      this.focus = hit;
      this.redraw();
      if (already || !item.selectFirst) item.activate();
      return true;
    }
    if (nav.x !== 0 || nav.y !== 0) {
      const step = nav.y !== 0 ? { x: 0, y: nav.y } : { x: nav.x, y: 0 };
      const next = neighbour(
        this.items.map(({ rect }) => rect),
        this.focus,
        step,
      );
      if (next === null) return false;
      this.focus = next;
      this.redraw();
      return true;
    }
    if (confirm) {
      this.focused?.activate();
      return true;
    }
    return false;
  }
}
