import type { Enemy } from '../../entities/enemies';
import { currentAttack, type Boss } from '../../entities/boss';
import type { Obstacle } from '../../entities/obstacles';

const STEPS_PER_SECOND = 9;
const THROW_TIME = 0.25;

/** Varje fiende har fyra steg, en varning och ett anfall. */
export function enemyFrame({ def, state, age, timer }: Enemy): string {
  if (state === 'gömd') return `${def.sprite}/gomd${Math.floor(age * 4) % 2}`;
  if (state === 'varnar') return `${def.sprite}/varnar`;
  if (state === 'anfaller') return `${def.sprite}/anfall`;
  const { behaviour } = def;
  const pause = 'pause' in behaviour ? behaviour.pause : 0;
  const rest = behaviour.type === 'dyker' ? behaviour.exposed : pause;
  const justThrew = rest > 0 && state === 'väntar' && timer > rest - THROW_TIME;
  if (justThrew) return `${def.sprite}/anfall`;
  return `${def.sprite}/ga${Math.floor(age * STEPS_PER_SECOND) % 4}`;
}

/** Rullande hinder har två rutor. */
export function obstacleFrame({ def, rollSpeed, y }: Obstacle): string {
  return `${def.sprite}/${rollSpeed > 0 ? Math.floor(Math.abs(y) / 8) % 2 : 0}`;
}

export function bossFrame(boss: Boss): string {
  const { sprite, idle, walk } = boss.def;
  const attack = currentAttack(boss);
  if (boss.state === 'väntar') return `${sprite}/${idle[Math.floor(boss.age * 3) % 2] ?? idle[0]}`;
  const attacking = boss.state === 'varnar' || boss.state === 'anfaller';
  const rushing = boss.state === 'anfaller' && attack.type === 'rusning';
  if (attacking && !rushing) return `${sprite}/${attack.pose}`;
  return `${sprite}/${walk[Math.floor(Math.abs(boss.y) / 14) % 2] ?? walk[0]}`;
}

/** Hoppande fiender vrids i riktningen de hoppar. Bilden är ritad med nosen nedåt. */
export function enemyRotation({ def, state, vx, vy }: Enemy): number {
  if (def.behaviour.type !== 'hoppar' || state !== 'anfaller') return 0;
  return Math.atan2(-vx, vy);
}
