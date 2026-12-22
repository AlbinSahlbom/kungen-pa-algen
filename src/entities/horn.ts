import { HORN } from '../config/balance';
import { clampToArea, type Player } from './player';

/** Startar hornstöten om den är laddad. Ger sant om den startade. */
export function tryHorn(player: Player, cooldown: number): boolean {
  if (player.hornCooldown > 0 || player.hornTime > 0) return false;
  player.hornTime = HORN.duration;
  player.hornCooldown = cooldown;
  player.invulnerable = Math.max(player.invulnerable, HORN.duration + HORN.graceAfter);
  player.hornCount += 1;
  return true;
}

export function updateHorn(player: Player, dt: number): void {
  if (player.hornTime > 0) {
    player.y -= HORN.rushSpeed * Math.min(dt, player.hornTime);
    clampToArea(player);
    player.hornTime = Math.max(0, player.hornTime - dt);
  }
  player.hornCooldown = Math.max(0, player.hornCooldown - dt);
}
