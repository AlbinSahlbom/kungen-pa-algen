import type Phaser from 'phaser';
import type { Ground } from '../../config/levels';
import { FEEL } from '../../config/feel';
import type { GameEvent } from '../../systems/events';
import { Pool, type Pooled } from '../../systems/pool';
import type { World } from '../../systems/world';
import { show } from '../sprites';
import { PoolView } from './PoolView';

type Kind = 'damm' | 'rok' | 'gnista' | 'flisa' | 'stank' | 'droppe' | 'sno' | 'isflisa';

/** Det som yr upp från olika underlag. */
const SPRAY: Record<Ground, Kind> = { mark: 'damm', vatten: 'droppe', is: 'sno' };

interface Particle extends Pooled {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Följer marken när banan rullar. */
  grounded: boolean;
  age: number;
  life: number;
}

const FRAMES = 4;

/** Damm, flisor, gnistor, rök och skärmskakning. Påverkar aldrig spelreglerna. */
export class Effekter {
  private readonly pool = new Pool<Particle>(() => ({
    active: false,
    kind: 'damm',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    grounded: false,
    age: 0,
    life: 1,
  }));
  private readonly view: PoolView<Particle>;
  private readonly scene: Phaser.Scene;
  private readonly shakeAllowed: () => boolean;
  private hoofIn = 0;
  private spray: Kind = 'damm';
  /** Smällar som återstår efter en besegrad boss. */
  private readonly blasts: { x: number; y: number; delay: number }[] = [];

  constructor(scene: Phaser.Scene, shakeAllowed: () => boolean) {
    this.scene = scene;
    this.shakeAllowed = shakeAllowed;
    this.view = new PoolView(scene, this.pool, 46, (image, particle) => {
      const frame = Math.min(FRAMES - 1, Math.floor((particle.age / particle.life) * FRAMES));
      // Flisor snurrar genom sina rutor, resten krymper bort.
      const shown = particle.kind.endsWith('flisa')
        ? Math.floor(particle.age * 14) % FRAMES
        : frame;
      show(image, `${particle.kind}/${shown}`).setPosition(
        Math.round(particle.x),
        Math.round(particle.y),
      );
    });
  }

  handle({ type, x, y, sprite }: GameEvent): void {
    switch (type) {
      case 'fiendeträff':
        this.burst('gnista', x, y, 3, 60);
        break;
      case 'bossTräff':
        this.burst('gnista', x, y + 14, 3, 80);
        break;
      case 'fiendeDöd':
        this.burst('rok', x, y, 5, 45);
        this.burst('gnista', x, y, 5, 95);
        this.shake('light');
        break;
      case 'kross':
        this.burst(this.spray === 'sno' ? 'isflisa' : 'flisa', x, y, 12, 130);
        this.burst(this.spray, x, y, 6, 60);
        this.shake('light');
        break;
      case 'hornstöt':
        this.burst(this.spray, x, y + 24, 8, 70);
        break;
      case 'gyttja':
        this.burst('stank', x, y, 8, 70);
        break;
      case 'plask':
        this.burst(sprite === 'stank' ? 'stank' : this.spray, x, y, 16, 120);
        this.shake('light');
        break;
      case 'isbrott':
        this.burst('isflisa', x, y, 6, 70);
        this.burst('sno', x, y, 6, 60);
        break;
      case 'mynt':
        this.burst('gnista', x, y, 2, 30);
        break;
      case 'föremål':
        this.burst('gnista', x, y, 12, 110);
        break;
      case 'spelareTräff':
        this.burst('gnista', x, y, 6, 100);
        this.shake('hard');
        break;
      case 'spelareDöd':
        this.burst('rok', x, y, 9, 70);
        this.shake('hard');
        break;
      case 'bossDöd':
        for (let i = 0; i < 9; i++) {
          this.blasts.push({
            x: x + (Math.random() - 0.5) * 44,
            y: y + (Math.random() - 0.5) * 44,
            delay: i * 0.12,
          });
        }
        this.shake('boss');
        break;
      default:
    }
  }

  update(world: World, dt: number): void {
    this.spray = SPRAY[world.level?.content.ground ?? 'mark'];
    this.dust(world, dt);
    for (const blast of [...this.blasts]) {
      blast.delay -= dt;
      if (blast.delay > 0) continue;
      this.blasts.splice(this.blasts.indexOf(blast), 1);
      this.burst('rok', blast.x, blast.y, 5, 60);
      this.burst('gnista', blast.x, blast.y, 6, 130);
    }
    const moving = world.phase === 'spelar';
    this.pool.each((particle) => {
      particle.age += dt;
      if (particle.age >= particle.life) {
        particle.active = false;
        return;
      }
      const slow = Math.exp(-3 * dt);
      particle.vx *= slow;
      particle.vy *= slow;
      particle.x += particle.vx * dt;
      particle.y += (particle.vy + (particle.grounded && moving ? world.scrollSpeed : 0)) * dt;
    });
    this.view.update();
  }

  /** Damm från hovarna, mer under en hornstöt, och guldgnistor när mjödhornet skyddar. */
  private dust({ player, phase }: World, dt: number): void {
    if (phase !== 'spelar') return;
    this.hoofIn -= dt;
    if (this.hoofIn > 0) return;
    const rushing = player.hornTime > 0;
    this.hoofIn = rushing ? FEEL.dust.rushEvery : FEEL.dust.every;
    for (const side of [-9, 9]) {
      this.add(this.spray, player.x + side, player.y + 22, (Math.random() - 0.5) * 24, 10);
    }
    if (player.effects.mjodhorn > 0) {
      const angle = Math.random() * Math.PI * 2;
      this.add('gnista', player.x + Math.cos(angle) * 22, player.y + Math.sin(angle) * 28, 0, -20);
    }
  }

  private burst(kind: Kind, x: number, y: number, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const pace = speed * (0.4 + Math.random() * 0.6);
      this.add(kind, x, y, Math.cos(angle) * pace, Math.sin(angle) * pace);
    }
  }

  private add(kind: Kind, x: number, y: number, vx: number, vy: number): void {
    if (this.pool.activeCount >= FEEL.maxParticles) return;
    Object.assign(this.pool.take(), {
      kind,
      x,
      y,
      vx,
      vy,
      grounded: kind !== 'gnista',
      age: 0,
      life: FEEL.life[kind] * (0.75 + Math.random() * 0.5),
    } satisfies Partial<Particle>);
  }

  private shake(power: keyof typeof FEEL.shake): void {
    if (!this.shakeAllowed()) return;
    const { milliseconds, strength } = FEEL.shake[power];
    this.scene.cameras.main.shake(milliseconds, strength);
  }
}
