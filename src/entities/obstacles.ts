import { DISPLAY } from '../config/display';
import { OBSTACLES, type ObstacleDef, type ObstacleId } from '../config/obstacles';
import { Pool, type Pooled } from '../systems/pool';

export interface Obstacle extends Pooled {
  def: ObstacleDef;
  x: number;
  y: number;
  halfW: number;
  halfH: number;
  /** Egen fart utöver markens, till exempel för rullande stockar. */
  rollSpeed: number;
}

export function createObstaclePool(): Pool<Obstacle> {
  return new Pool(() => ({
    active: false,
    def: OBSTACLES.stock,
    x: 0,
    y: 0,
    halfW: 0,
    halfH: 0,
    rollSpeed: 0,
  }));
}

export function spawnObstacle(
  pool: Pool<Obstacle>,
  id: ObstacleId,
  x: number,
  rollSpeed = 0,
): Obstacle {
  const def: ObstacleDef = OBSTACLES[id];
  const obstacle = pool.take();
  obstacle.def = def;
  obstacle.x = x;
  obstacle.y = -def.halfH - 4;
  obstacle.halfW = def.halfW;
  obstacle.halfH = def.halfH;
  obstacle.rollSpeed = rollSpeed;
  return obstacle;
}

export function moveObstacles(pool: Pool<Obstacle>, scrollSpeed: number, dt: number): void {
  pool.each((obstacle) => {
    obstacle.y += (scrollSpeed + obstacle.rollSpeed) * dt;
    if (obstacle.y > DISPLAY.height + obstacle.halfH + 10) obstacle.active = false;
  });
}
