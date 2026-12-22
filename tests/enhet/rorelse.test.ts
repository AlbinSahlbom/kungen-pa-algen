import { describe, expect, it } from 'vitest';
import { PLAYER, START } from '../../src/config/balance';
import { addDrag, createPlayer, movePlayer } from '../../src/entities/player';
import { World } from '../../src/systems/world';

const STILL = { x: 0, y: 0 };

describe('rörelse', () => {
  it('beror på tid och inte på bildfrekvens', () => {
    const run = (fps: number): number => {
      const world = new World();
      for (let i = 0; i < fps / 2; i++) {
        world.update(1 / fps, { move: { x: 1, y: 0 }, drag: STILL, horn: false });
      }
      return world.player.x;
    };
    expect(run(30)).toBeCloseTo(run(120), 5);
    expect(run(60) - PLAYER.startX).toBeCloseTo(START.speed / 2, 5);
  });

  it('håller spelaren i de nedre två tredjedelarna', () => {
    const player = createPlayer();
    movePlayer(player, { x: -1, y: -1 }, 100);
    expect(player.x).toBe(PLAYER.area.left);
    expect(player.y).toBe(PLAYER.area.top);
    expect(player.y).toBeGreaterThanOrEqual(400 / 3);
    movePlayer(player, { x: 1, y: 1 }, 100);
    expect(player.x).toBe(PLAYER.area.right);
    expect(player.y).toBe(PLAYER.area.bottom);
  });

  it('följer fingret men inte fortare än älgens fart', () => {
    const player = createPlayer();
    addDrag(player, { x: 30, y: 0 });
    movePlayer(player, STILL, 0.1);
    expect(player.x - PLAYER.startX).toBeCloseTo(START.speed * 0.1);
    movePlayer(player, STILL, 1);
    expect(player.x - PLAYER.startX).toBeCloseTo(30);
  });
});
