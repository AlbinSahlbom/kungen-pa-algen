import type { ItemId } from '../config/items';
import { PLAYER } from '../config/balance';
import type { Point } from '../systems/input';
import { startStats, type Stats } from '../systems/stats';

export interface PlayerControl {
  move: Point;
  drag: Point;
}

export interface Player {
  x: number;
  y: number;
  /** Senaste rörelsen i sidled, för lutning i grafiken. */
  vx: number;
  /** Återstående väg till fingret. */
  lag: Point;
  speed: number;
  /** Lägre än 1 när något bromsar, till exempel gyttja. */
  grip: number;
  health: number;
  /** Tid kvar som figuren blinkar efter en träff. */
  hurtTime: number;
  /** Tid till nästa kast. */
  throwIn: number;
  /** Tid kvar av pågående hornstöt. */
  hornTime: number;
  /** Tid tills hornstöten är laddad igen. */
  hornCooldown: number;
  /** Löpnummer, så att varje hornstöt skadar en fiende högst en gång. */
  hornCount: number;
  /** Tid kvar som osårbar. */
  invulnerable: number;
  /** Tid kvar för varje tillfälligt föremål. */
  effects: Record<ItemId, number>;
}

export function createPlayer(stats: Stats = startStats()): Player {
  return {
    x: PLAYER.startX,
    y: PLAYER.startY,
    vx: 0,
    lag: { x: 0, y: 0 },
    speed: stats.speed,
    grip: 1,
    health: stats.maxHealth,
    hurtTime: 0,
    throwIn: stats.throwInterval,
    hornTime: 0,
    hornCooldown: 0,
    hornCount: 0,
    invulnerable: 0,
    effects: { hjarta: 0, kantarell: 0, mjodhorn: 0, guldapple: 0 },
  };
}

export function clampToArea(player: Player): void {
  const { left, right, top, bottom } = PLAYER.area;
  player.x = Math.min(right, Math.max(left, player.x));
  player.y = Math.min(bottom, Math.max(top, player.y));
}

export function addDrag(player: Player, drag: Point): void {
  player.lag.x += drag.x;
  player.lag.y += drag.y;
  const length = Math.hypot(player.lag.x, player.lag.y);
  if (length > PLAYER.maxDragLag) {
    player.lag.x *= PLAYER.maxDragLag / length;
    player.lag.y *= PLAYER.maxDragLag / length;
  }
}

/**
 * Flyttar älgen, aldrig fortare än dess fart, vare sig med tangenter eller finger.
 * Strömmen drar dessutom älgen i sidled.
 */
export function movePlayer(player: Player, move: Point, dt: number, flow = 0): void {
  const reach = player.speed * player.grip * dt;
  const before = player.x;
  if (move.x !== 0 || move.y !== 0) {
    player.x += move.x * reach;
    player.y += move.y * reach;
    player.lag.x = 0;
    player.lag.y = 0;
  } else {
    const left = Math.hypot(player.lag.x, player.lag.y);
    if (left > 0) {
      const part = Math.min(1, reach / left);
      player.x += player.lag.x * part;
      player.y += player.lag.y * part;
      player.lag.x *= 1 - part;
      player.lag.y *= 1 - part;
    }
  }
  player.x += flow * dt;
  clampToArea(player);
  player.vx = dt > 0 ? (player.x - before) / dt : 0;
}
