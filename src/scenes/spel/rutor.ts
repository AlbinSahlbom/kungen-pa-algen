import type { Enemy } from '../../entities/enemies';
import type { Obstacle } from '../../entities/obstacles';

const STEPS_PER_SECOND = 9;
const THROW_TIME = 0.25;

/** Varje fiende har fyra steg, en varning och ett anfall. */
export function enemyFrame({ def, state, age, timer }: Enemy): string {
  if (state === 'varnar') return `${def.sprite}/varnar`;
  if (state === 'anfaller') return `${def.sprite}/anfall`;
  const { behaviour } = def;
  const justThrew =
    behaviour.type === 'skytt' && state === 'väntar' && timer > behaviour.pause - THROW_TIME;
  if (justThrew) return `${def.sprite}/anfall`;
  return `${def.sprite}/ga${Math.floor(age * STEPS_PER_SECOND) % 4}`;
}

/** Rullande hinder har två rutor. */
export function obstacleFrame({ def, rollSpeed, y }: Obstacle): string {
  return `${def.sprite}/${rollSpeed > 0 ? Math.floor(y / 8) % 2 : 0}`;
}
