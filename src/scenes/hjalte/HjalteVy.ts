import type Phaser from 'phaser';
import { BLINK_RATE, DEATH_TIME, START } from '../../config/balance';
import type { UpgradeLevels } from '../../config/upgrades';
import type { World } from '../../systems/world';
import { HERO_CENTER, HERO_SIZE, type HeroFrame } from './lager';
import { composeHero } from './textur';

/** Pixlar som marken rullar per ruta i galoppen. */
const STRIDE = 7;
const THROW_POSE = 0.09;
const HIT_POSE = 0.18;

/** Vilken ruta som ska visas just nu. */
export function heroFrame(world: World): HeroFrame {
  const { player, phase, phaseTime, scrolled, stats } = world;
  if (phase !== 'spelar') {
    if (world.won) return 'rid0-arm0';
    const part = phaseTime / DEATH_TIME;
    return phase === 'slut' || part > 0.4 ? 'dod2' : part > 0.18 ? 'dod1' : 'dod0';
  }
  if (player.hornTime > 0) return Math.floor(player.hornTime * 14) % 2 ? 'stot0' : 'stot1';
  if (player.hurtTime > START.invulnerableAfterHit - HIT_POSE) return 'traff';
  const legs = (Math.floor(scrolled / STRIDE) % 4) as 0 | 1 | 2 | 3;
  const sinceThrow = stats.throwInterval - player.throwIn;
  const arm = sinceThrow < THROW_POSE ? 2 : player.throwIn < THROW_POSE ? 1 : 0;
  return `rid${legs}-arm${arm}`;
}

export class HjalteVy {
  readonly image: Phaser.GameObjects.Image;
  private readonly walking: string;
  private readonly swimming: string;

  constructor(scene: Phaser.Scene, levels: UpgradeLevels, depth: number) {
    this.walking = composeHero(scene, levels);
    this.swimming = composeHero(scene, levels, true);
    this.image = scene.add
      .image(0, 0, this.walking, 'rid0-arm0' satisfies HeroFrame)
      .setOrigin(HERO_CENTER.x / HERO_SIZE.w, HERO_CENTER.y / HERO_SIZE.h)
      .setDepth(depth);
  }

  update(world: World): void {
    const { player, phase } = world;
    const blink = player.hurtTime > 0 && (player.hurtTime * BLINK_RATE) % 1 > 0.5;
    const inWater = world.level?.content.ground === 'vatten';
    this.image
      .setTexture(inWater ? this.swimming : this.walking, heroFrame(world))
      .setPosition(Math.round(player.x), Math.round(player.y))
      .setAlpha(blink && phase === 'spelar' ? 0.25 : 1);
  }
}
