/** En rektangel med mittpunkt och halva sidor. */
export interface Box {
  x: number;
  y: number;
  halfW: number;
  halfH: number;
}

export function overlaps(a: Box, b: Box): boolean {
  return Math.abs(a.x - b.x) < a.halfW + b.halfW && Math.abs(a.y - b.y) < a.halfH + b.halfH;
}

/** Avståndet från en punkt till rektangelns kant. Noll inuti rektangeln. */
export function distanceTo(box: Box, x: number, y: number): number {
  const dx = Math.max(0, Math.abs(x - box.x) - box.halfW);
  const dy = Math.max(0, Math.abs(y - box.y) - box.halfH);
  return Math.hypot(dx, dy);
}
