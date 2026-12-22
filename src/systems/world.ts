import { HORN, MAX_STEP } from '../config/balance';
import { tryHorn, updateHorn } from '../entities/horn';
import { addDrag, createPlayer, movePlayer, type PlayerControl } from '../entities/player';
import { createProjectilePool, moveProjectiles, throwSpiror } from '../entities/projectiles';
import { damagePerSpira, startStats, type Stats } from './stats';

export interface WorldControl extends PlayerControl {
  horn: boolean;
}

/**
 * Hela spelplanen utan grafik och ljud. Scenen ritar det som finns här,
 * och tester och simuleringar kan köra spelet utan webbläsare.
 */
export class World {
  readonly stats: Stats;
  readonly player;
  readonly shots = createProjectilePool();
  /** Hur långt marken har rullat, i pixlar. */
  scrolled = 0;
  scrollSpeed = 60;
  /** Tid kvar då ett tidigt tryck på hornstöt fortfarande räknas. */
  private hornBuffer = 0;

  constructor(stats: Stats = startStats()) {
    this.stats = stats;
    this.player = createPlayer(stats);
  }

  update(seconds: number, control: WorldControl): void {
    if (control.horn) this.hornBuffer = HORN.buffer;
    addDrag(this.player, control.drag);
    const steps = Math.max(1, Math.ceil(seconds / MAX_STEP));
    for (let i = 0; i < steps; i++) this.step(seconds / steps, control);
  }

  private step(dt: number, control: PlayerControl): void {
    this.scrolled += this.scrollSpeed * dt;
    const { player } = this;
    movePlayer(player, control.move, dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    updateHorn(player, dt);
    if (this.hornBuffer > 0) {
      this.hornBuffer = tryHorn(player, this.stats.hornCooldown) ? 0 : this.hornBuffer - dt;
    }
    this.throwWhenReady(dt);
    moveProjectiles(this.shots, dt);
  }

  /** Hur laddad hornstöten är, från 0 till 1. */
  get hornCharge(): number {
    return 1 - this.player.hornCooldown / this.stats.hornCooldown;
  }

  private throwWhenReady(dt: number): void {
    const { player, stats } = this;
    player.throwIn -= dt;
    if (player.throwIn > 0) return;
    player.throwIn += stats.throwInterval;
    throwSpiror(this.shots, player.x, player.y, stats.throwPattern, damagePerSpira(stats));
  }
}
