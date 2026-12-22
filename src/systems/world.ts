import { MAX_STEP } from '../config/balance';
import { addDrag, createPlayer, movePlayer, type PlayerControl } from '../entities/player';
import { createProjectilePool, moveProjectiles, throwSpiror } from '../entities/projectiles';
import { damagePerSpira, startStats, type Stats } from './stats';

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

  constructor(stats: Stats = startStats()) {
    this.stats = stats;
    this.player = createPlayer(stats);
  }

  update(seconds: number, control: PlayerControl): void {
    addDrag(this.player, control.drag);
    const steps = Math.max(1, Math.ceil(seconds / MAX_STEP));
    for (let i = 0; i < steps; i++) this.step(seconds / steps, control);
  }

  private step(dt: number, control: PlayerControl): void {
    this.scrolled += this.scrollSpeed * dt;
    movePlayer(this.player, control.move, dt);
    this.throwWhenReady(dt);
    moveProjectiles(this.shots, dt);
  }

  private throwWhenReady(dt: number): void {
    const { player, stats } = this;
    player.throwIn -= dt;
    if (player.throwIn > 0) return;
    player.throwIn += stats.throwInterval;
    throwSpiror(this.shots, player.x, player.y, stats.throwPattern, damagePerSpira(stats));
  }
}
