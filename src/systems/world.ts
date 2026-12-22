import { MAX_STEP } from '../config/balance';
import { addDrag, createPlayer, movePlayer, type PlayerControl } from '../entities/player';

/**
 * Hela spelplanen utan grafik och ljud. Scenen ritar det som finns här,
 * och tester och simuleringar kan köra spelet utan webbläsare.
 */
export class World {
  readonly player = createPlayer();
  /** Hur långt marken har rullat, i pixlar. */
  scrolled = 0;
  scrollSpeed = 60;

  update(seconds: number, control: PlayerControl): void {
    addDrag(this.player, control.drag);
    const steps = Math.max(1, Math.ceil(seconds / MAX_STEP));
    for (let i = 0; i < steps; i++) this.step(seconds / steps, control);
  }

  private step(dt: number, control: PlayerControl): void {
    this.scrolled += this.scrollSpeed * dt;
    movePlayer(this.player, control.move, dt);
  }
}
