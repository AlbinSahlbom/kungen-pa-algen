import type { Enemy } from '../../entities/enemies';
import { currentAttack, type Boss } from '../../entities/boss';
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
  return `${def.sprite}/${rollSpeed > 0 ? Math.floor(Math.abs(y) / 8) % 2 : 0}`;
}

export function bossFrame(boss: Boss): string {
  const { sprite } = boss.def;
  const attack = currentAttack(boss).type;
  const twoStep = Math.floor(Math.abs(boss.y) / 14) % 2;
  if (boss.state === 'varnar') {
    if (attack === 'solfjäder') return `${sprite}/kastar`;
    return attack === 'rusning' ? `${sprite}/laddar` : `${sprite}/visslar`;
  }
  if (boss.state === 'anfaller' && attack === 'solfjäder') return `${sprite}/kastar`;
  if (boss.state === 'anfaller' && attack === 'stockregn') return `${sprite}/visslar`;
  if (boss.state === 'väntar') return `${sprite}/sta${Math.floor(boss.age * 3) % 2}`;
  return `${sprite}/rusar${twoStep}`;
}
