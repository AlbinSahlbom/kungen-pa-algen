import { DEATH_TIME, HORN, MAX_STEP, PLAYER, START } from '../config/balance';
import type { EnemyId } from '../config/enemies';
import { COIN, ITEM_EFFECT, ITEM_IDS, ITEMS, type ItemId } from '../config/items';
import type { ObstacleId } from '../config/obstacles';
import { createEnemyPool, spawnEnemy, updateEnemies, type Enemy } from '../entities/enemies';
import { tryHorn, updateHorn } from '../entities/horn';
import {
  createObstaclePool,
  moveObstacles,
  spawnObstacle,
  type Obstacle,
} from '../entities/obstacles';
import {
  createCoinPool,
  createItemPool,
  dropCoins,
  moveCoins,
  moveItems,
  pickItem,
} from '../entities/pickups';
import { addDrag, createPlayer, movePlayer, type PlayerControl } from '../entities/player';
import { createProjectilePool, moveProjectiles, throwSpiror } from '../entities/projectiles';
import { distanceTo, overlaps, type Box } from './collision';
import type { GameEvent, GameEventType } from './events';
import { Random } from './random';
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
  readonly random: Random;
  readonly player;
  readonly shots = createProjectilePool();
  readonly enemyShots = createProjectilePool();
  readonly enemies = createEnemyPool();
  readonly obstacles = createObstaclePool();
  readonly coins = createCoinPool();
  readonly items = createItemPool();
  /** Guld som samlats i rundan. Kan ha decimaler på grund av bonusar. */
  gold = 0;
  /** Banans guldbonus. */
  goldFactor = 1;
  /** Hur långt marken har rullat, i pixlar. */
  scrolled = 0;
  scrollSpeed = 60;
  kills = 0;
  phase: 'spelar' | 'dör' | 'slut' = 'spelar';
  /** Tid i nuvarande fas. */
  phaseTime = 0;
  private events: GameEvent[] = [];
  /** Tid kvar då ett tidigt tryck på hornstöt fortfarande räknas. */
  private hornBuffer = 0;

  constructor(stats: Stats = startStats(), seed = 1) {
    this.stats = stats;
    this.random = new Random(seed);
    this.player = createPlayer(stats);
  }

  update(seconds: number, control: WorldControl): void {
    if (control.horn) this.hornBuffer = HORN.buffer;
    addDrag(this.player, control.drag);
    const steps = Math.max(1, Math.ceil(seconds / MAX_STEP));
    for (let i = 0; i < steps; i++) this.step(seconds / steps, control);
  }

  /** Hämtar och tömmer listan med händelser. */
  takeEvents(): GameEvent[] {
    const events = this.events;
    this.events = [];
    return events;
  }

  /** Hur laddad hornstöten är, från 0 till 1. */
  get hornCharge(): number {
    return 1 - this.player.hornCooldown / this.stats.hornCooldown;
  }

  addEnemy(id: EnemyId, x: number): Enemy {
    return spawnEnemy(this.enemies, id, x, this.random);
  }

  addObstacle(id: ObstacleId, x: number, rollSpeed = 0): Obstacle {
    return spawnObstacle(this.obstacles, id, x, rollSpeed);
  }

  private step(dt: number, control: WorldControl): void {
    if (this.phase === 'slut') return;
    this.phaseTime += dt;
    if (this.phase === 'dör') {
      moveProjectiles(this.shots, dt);
      moveProjectiles(this.enemyShots, dt);
      if (this.phaseTime >= DEATH_TIME) this.setPhase('slut');
      return;
    }
    this.scrolled += this.scrollSpeed * dt;
    this.updatePlayer(dt, control);
    this.throwWhenReady(dt);
    moveProjectiles(this.shots, dt);
    moveProjectiles(this.enemyShots, dt);
    moveObstacles(this.obstacles, this.scrollSpeed, dt);
    updateEnemies(
      this.enemies,
      {
        target: this.player,
        random: this.random,
        warn: (enemy) => this.emit('varning', enemy.x, enemy.y),
        shoot: (def, x, y, vx, vy) => {
          const { sprite, halfW, halfH } = def;
          Object.assign(this.enemyShots.take(), { x, y, vx, vy, sprite, halfW, halfH });
          this.emit('skott', x, y);
        },
      },
      dt,
    );
    this.hitEnemies();
    if (this.player.hornTime > 0) this.ramWithHorns();
    this.hitPlayer();
    moveCoins(this.coins, this.player, this.scrollSpeed, dt);
    moveItems(this.items, this.scrollSpeed, dt);
    this.collect();
  }

  private collect(): void {
    const { player, stats } = this;
    const box = this.playerBox;
    this.coins.each((coin) => {
      const distance = distanceTo(box, coin.x, coin.y);
      if (distance <= stats.pickupRange) coin.pulled = true;
      if (distance > COIN.halfSize) return;
      coin.active = false;
      const apple = player.effects.guldapple > 0 ? ITEM_EFFECT.guldappleGoldFactor : 1;
      const amount = coin.value * stats.goldFactor * this.goldFactor * apple;
      this.gold += amount;
      this.emit('mynt', coin.x, coin.y, { amount });
    });
    this.items.each((item) => {
      if (distanceTo(box, item.x, item.y) > item.halfW) return;
      item.active = false;
      this.useItem(item.id);
    });
  }

  useItem(id: ItemId): void {
    const { player, stats } = this;
    if (id === 'hjarta') {
      player.health = Math.min(stats.maxHealth, player.health + ITEM_EFFECT.heartHealth);
    }
    player.effects[id] = ITEMS[id].seconds;
    this.emit('föremål', player.x, player.y, { sprite: ITEMS[id].sprite });
  }

  dropItem(id: ItemId, x: number, y: number): void {
    Object.assign(this.items.take(), { id, x, y });
  }

  private setPhase(phase: World['phase']): void {
    this.phase = phase;
    this.phaseTime = 0;
  }

  private hitPlayer(): void {
    const box = this.playerBox;
    this.enemies.each((enemy) => {
      if (overlaps(box, enemy)) this.hurtPlayer(START.enemyDamage);
    });
    this.enemyShots.each((shot) => {
      if (!overlaps(box, shot)) return;
      shot.active = false;
      this.hurtPlayer(START.enemyDamage);
    });
    this.obstacles.each((obstacle) => {
      if (!overlaps(box, obstacle)) return;
      this.hurtPlayer(START.obstacleDamage * this.stats.obstacleDamageFactor);
    });
  }

  hurtPlayer(damage: number): void {
    const { player } = this;
    if (player.invulnerable > 0 || player.effects.mjodhorn > 0) return;
    if (this.phase !== 'spelar') return;
    player.health = Math.max(0, player.health - damage);
    if (player.health <= 0) {
      this.setPhase('dör');
      this.emit('spelareDöd', player.x, player.y);
      return;
    }
    player.invulnerable = START.invulnerableAfterHit;
    player.hurtTime = START.invulnerableAfterHit;
    this.emit('spelareTräff', player.x, player.y);
  }

  private updatePlayer(dt: number, control: WorldControl): void {
    const { player } = this;
    movePlayer(player, control.move, dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.hurtTime = Math.max(0, player.hurtTime - dt);
    for (const id of ITEM_IDS) player.effects[id] = Math.max(0, player.effects[id] - dt);
    updateHorn(player, dt);
    if (this.hornBuffer <= 0) return;
    if (tryHorn(player, this.stats.hornCooldown)) {
      this.hornBuffer = 0;
      this.emit('hornstöt', player.x, player.y);
    } else {
      this.hornBuffer -= dt;
    }
  }

  private throwWhenReady(dt: number): void {
    const { player, stats } = this;
    player.throwIn -= dt * (player.effects.kantarell > 0 ? ITEM_EFFECT.kantarellThrowFactor : 1);
    if (player.throwIn > 0) return;
    player.throwIn += stats.throwInterval;
    throwSpiror(this.shots, player.x, player.y, stats.throwPattern, damagePerSpira(stats));
    this.emit('kast', player.x, player.y);
  }

  /** Spiror flyger över hinder och träffar bara fiender. */
  private hitEnemies(): void {
    this.shots.each((shot) => {
      this.enemies.each((enemy) => {
        if (!shot.active || enemy.y < 0 || !overlaps(shot, enemy)) return;
        shot.active = false;
        this.damageEnemy(enemy, shot.damage);
      });
    });
  }

  private ramWithHorns(): void {
    const { player, stats } = this;
    const { halfW, halfH, offsetY } = HORN.hit;
    const horns: Box = { x: player.x, y: player.y + offsetY, halfW, halfH };
    this.obstacles.each((obstacle) => {
      if (overlaps(horns, obstacle)) this.crush(obstacle);
    });
    this.enemies.each((enemy) => {
      if (enemy.hornCount === player.hornCount || !overlaps(horns, enemy)) return;
      enemy.hornCount = player.hornCount;
      this.damageEnemy(enemy, stats.hornDamage);
    });
  }

  private damageEnemy(enemy: Enemy, damage: number): void {
    enemy.health -= damage;
    enemy.sinceHit = 0;
    if (enemy.health > 0) {
      this.emit('fiendeträff', enemy.x, enemy.y);
      return;
    }
    enemy.active = false;
    this.kills += 1;
    this.emit('fiendeDöd', enemy.x, enemy.y, { sprite: enemy.def.sprite });
    dropCoins(this.coins, enemy.x, enemy.y, enemy.def.gold, this.random);
    if (this.random.chance(ITEM_EFFECT.dropChance)) {
      this.dropItem(pickItem(this.random), enemy.x, enemy.y);
    }
  }

  private crush(obstacle: Obstacle): void {
    obstacle.active = false;
    this.emit('kross', obstacle.x, obstacle.y, { sprite: obstacle.def.sprite });
    dropCoins(this.coins, obstacle.x, obstacle.y, obstacle.def.gold, this.random);
  }

  private emit(type: GameEventType, x: number, y: number, extra: Partial<GameEvent> = {}): void {
    this.events.push({ type, x, y, ...extra });
  }

  /** Spelarens träffområde. */
  get playerBox(): Box {
    return { x: this.player.x, y: this.player.y, ...PLAYER.hit };
  }
}
