import { DEATH_TIME, HORN, MAX_STEP, PLAYER, START } from '../config/balance';
import { BOSS_FIGHT } from '../config/bosses';
import type { EnemyId, ProjectileDef, SplashDef } from '../config/enemies';
import { COIN, ITEM_EFFECT, ITEM_IDS, ITEMS, type ItemId } from '../config/items';
import { builtLevel, type BuiltLevel } from '../config/levels';
import type { ObstacleId } from '../config/obstacles';
import { HOLE } from '../config/ice';
import { FLOW } from '../config/river';
import { FOG, MUD } from '../config/swamp';
import {
  createBoss,
  dangerZones,
  isAngry,
  isVulnerable,
  updateBoss,
  type Boss,
  type BossSurroundings,
} from '../entities/boss';
import {
  createEnemyPool,
  isEntering,
  isHidden,
  spawnEnemy,
  updateEnemies,
  type Enemy,
  type EnemySurroundings,
} from '../entities/enemies';
import { createHolePool, isInHole, moveHoles, spawnCrack, spawnHole } from '../entities/holes';
import { tryHorn, updateHorn } from '../entities/horn';
import { createMudPool, isInMud, moveMud, spawnMud } from '../entities/mud';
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
import {
  addDrag,
  createPlayer,
  glidePlayer,
  movePlayer,
  type PlayerControl,
} from '../entities/player';
import { createProjectilePool, moveProjectiles, throwSpiror } from '../entities/projectiles';
import { createSplashPool, moveSplashes } from '../entities/splashes';
import { distanceTo, overlaps, type Box } from './collision';
import type { GameEvent, GameEventType } from './events';
import { Random } from './random';
import { Spawner } from './spawn';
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
  readonly mud = createMudPool();
  readonly holes = createHolePool();
  readonly splashes = createSplashPool();
  readonly coins = createCoinPool();
  readonly items = createItemPool();
  /** Guld som samlats i rundan. Kan ha decimaler på grund av bonusar. */
  gold = 0;
  /** Hur tät dimman är just nu, från 0 till 1. */
  fog = 0;
  /** Strömmen i sidled just nu, i pixlar per sekund. */
  flow = 0;
  /** Banans guldbonus. */
  goldFactor = 1;
  /** Hur långt marken har rullat, i pixlar. */
  scrolled = 0;
  scrollSpeed = 60;
  kills = 0;
  phase: 'spelar' | 'dör' | 'slut' = 'spelar';
  /** Tid i nuvarande fas. */
  phaseTime = 0;
  /** Null i test som inte behöver någon bana. */
  level: BuiltLevel | null = null;
  /** Var i banan rundan är: på väg, mot bossen eller efter segern. */
  stage: 'bana' | 'bossvarning' | 'boss' | 'klar' = 'bana';
  /** Tid i nuvarande del av banan. */
  stageTime = 0;
  boss: Boss | null = null;
  /** Sant när den sista byggda banan är avklarad. */
  won = false;
  /** Det som fiender och bossar ser och kan göra. */
  private readonly surroundings: EnemySurroundings & BossSurroundings;
  private spawner: Spawner | null = null;
  private events: GameEvent[] = [];
  /** Tid kvar då ett tidigt tryck på hornstöt fortfarande räknas. */
  private hornBuffer = 0;

  /** Banan som ska börja men som inte är laddad än. */
  waitingFor: BuiltLevel | null = null;
  private readonly isReady: (level: BuiltLevel) => boolean;

  constructor(
    stats: Stats = startStats(),
    seed = 1,
    level: BuiltLevel | null = null,
    isReady: (level: BuiltLevel) => boolean = () => true,
  ) {
    this.isReady = isReady;
    this.stats = stats;
    this.random = new Random(seed);
    this.player = createPlayer(stats);
    this.surroundings = {
      target: this.player,
      random: this.random,
      enemiesLeft: () => this.enemies.activeCount > 0,
      throwSplash: (def: SplashDef, from, x, y): void => {
        const { flight, radius, sprite, leaves = null } = def;
        // Markeringen rullar med marken och är framme på rätt plats när grytan landar.
        const startY = y - this.scrollSpeed * flight;
        const { x: fromX, y: fromY } = from;
        const place = { fromX, fromY, x, y: startY };
        Object.assign(this.splashes.take(), {
          ...place,
          radius,
          sprite,
          leaves,
          flight,
          left: flight,
        });
      },
      addObstacle: (id: ObstacleId, x: number, rollSpeed: number): void => {
        this.addObstacle(id, x, rollSpeed);
      },
      warn: (from: { x: number; y: number }): void => this.emit('varning', from.x, from.y),
      shoot: (def: ProjectileDef, x: number, y: number, vx: number, vy: number): void => {
        const { sprite, halfW, halfH, upright = false } = def;
        const shot = { x, y, vx, vy, sprite, halfW, halfH, upright };
        Object.assign(this.enemyShots.take(), shot);
        this.emit('skott', x, y);
      },
    };
    if (level) this.startLevel(level);
  }

  private startLevel(level: BuiltLevel): void {
    this.level = level;
    this.goldFactor = level.goldFactor;
    this.scrollSpeed = level.content.scrollSpeed;
    this.spawner = new Spawner(level.content);
    this.boss = null;
    this.setStage('bana');
    this.emit('nyBana', this.player.x, this.player.y, { amount: level.id });
  }

  private setStage(stage: World['stage']): void {
    this.stage = stage;
    this.stageTime = 0;
  }

  /** För banan framåt: fiender och hinder, sedan boss, sedan nästa bana. */
  private advanceLevel(dt: number): void {
    if (!this.level || !this.spawner) return;
    this.stageTime += dt;
    const { content } = this.level;
    if (this.stage === 'bana') {
      for (const spawn of this.spawner.until(this.stageTime)) {
        if (spawn.kind === 'fiende') this.addEnemy(spawn.id, spawn.x);
        else if (spawn.kind === 'hinder') this.addObstacle(spawn.id, spawn.x);
        else if (spawn.kind === 'vak') spawnCrack(this.holes, spawn.id, spawn.x);
        else spawnMud(this.mud, spawn.id, spawn.x);
      }
      if (this.stageTime < content.seconds) return;
      this.setStage('bossvarning');
      this.emit('bossKommer', this.player.x, this.player.y);
    } else if (this.stage === 'bossvarning') {
      // Bossen kommer först när fältet är tomt, annars skulle den få stå och vänta.
      if (this.stageTime < BOSS_FIGHT.introTime || this.enemies.activeCount > 0) return;
      this.boss = createBoss(content.boss);
      this.setStage('boss');
    } else if (this.stage === 'boss' && this.boss) {
      updateBoss(this.boss, this.surroundings, dt);
    } else if (this.stage === 'klar' && this.stageTime >= BOSS_FIGHT.victoryTime) {
      const next = builtLevel(this.level.id + 1);
      this.waitingFor = next && !this.isReady(next) ? next : null;
      if (this.waitingFor) return;
      if (next) {
        const { player, stats } = this;
        const healed = player.health + stats.maxHealth * BOSS_FIGHT.healBetweenLevels;
        player.health = Math.min(stats.maxHealth, healed);
        this.startLevel(next);
      } else {
        this.won = true;
        this.setPhase('slut');
      }
    }
  }

  private damageBoss(boss: Boss, damage: number): void {
    if (!isVulnerable(boss)) return;
    boss.health = Math.max(0, boss.health - damage);
    if (boss.sinceHit > BOSS_FIGHT.flashGap) boss.sinceHit = 0;
    if (boss.health > 0) {
      this.emit('bossTräff', boss.x, boss.y);
      return;
    }
    this.kills += 1;
    this.boss = null;
    this.setStage('klar');
    this.enemyShots.clear();
    this.enemies.clear();
    this.obstacles.clear();
    this.splashes.clear();
    this.emit('bossDöd', boss.x, boss.y, { sprite: boss.def.sprite });
    dropCoins(this.coins, boss.x, boss.y, boss.def.gold, this.random);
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
    this.advanceLevel(dt);
    this.updateGround(dt);
    this.updatePlayer(dt, control);
    this.throwWhenReady(dt);
    moveProjectiles(this.shots, dt);
    moveProjectiles(this.enemyShots, dt);
    moveObstacles(this.obstacles, this.scrollSpeed, dt);
    updateEnemies(this.enemies, this.surroundings, dt);
    this.hitEnemies();
    if (this.player.hornTime > 0) this.ramWithHorns();
    this.hitPlayer();
    moveCoins(this.coins, this.player, this.scrollSpeed, dt);
    moveItems(this.items, this.scrollSpeed, dt);
    this.collect();
  }

  /** Gyttja, vakar, ström, dimma och sådant som landar på marken. */
  private updateGround(dt: number): void {
    const { player } = this;
    moveMud(this.mud, this.scrollSpeed, dt);
    const stuck = isInMud(this.mud, player.x, player.y + MUD.hoofOffsetY);
    if (stuck && player.grip === 1) this.emit('gyttja', player.x, player.y + MUD.hoofOffsetY);
    player.grip = stuck ? MUD.speedFactor : 1;

    for (const { x, y } of moveHoles(this.holes, this.scrollSpeed, dt)) this.emit('isbrott', x, y);
    if (isInHole(this.holes, player.x, player.y + HOLE.hoofOffsetY)) {
      this.hurtPlayer(START.obstacleDamage * this.stats.obstacleDamageFactor);
    }

    const turn = FLOW.changePerSecond * dt;
    this.flow += Math.min(turn, Math.max(-turn, this.wantedFlow() - this.flow));
    const step = FOG.changePerSecond * dt;
    this.fog += Math.min(step, Math.max(-step, this.wantedFog() - this.fog));

    for (const { x, y, radius, leaves } of moveSplashes(this.splashes, this.scrollSpeed, dt)) {
      this.emit('plask', x, y, { sprite: leaves === 'gyttja' ? 'stank' : 'skvätt' });
      if (leaves === 'gyttja') spawnMud(this.mud, 'liten', x, y);
      if (leaves === 'vak') spawnHole(this.holes, 'liten', x, y);
      if (distanceTo(this.playerBox, x, y) < radius) this.hurtPlayer(START.enemyDamage);
    }
  }

  private wantedFlow(): number {
    const mechanic = this.level?.content.mechanic;
    if (mechanic?.type !== 'fors') return 0;
    if (this.stage === 'boss') {
      const { every, push } = mechanic.bossCurrent;
      return Math.floor(this.stageTime / every) % 2 === 0 ? push : -push;
    }
    if (this.stage !== 'bana') return 0;
    const now = mechanic.currents.find(({ from, to }) => {
      return from <= this.stageTime && this.stageTime < to;
    });
    return now?.push ?? 0;
  }

  private wantedFog(): number {
    const mechanic = this.level?.content.mechanic;
    if (mechanic?.type !== 'myr' || this.stage === 'klar') return 0;
    if (this.stage !== 'bana') return mechanic.bossFog[this.boss && isAngry(this.boss) ? 1 : 0];
    const bank = mechanic.fog.find(({ from, to }) => {
      return from <= this.stageTime && this.stageTime < to;
    });
    return bank?.density ?? 0;
  }

  private collect(): void {
    const { player, stats } = this;
    const box = this.playerBox;
    this.coins.each((coin) => {
      const distance = distanceTo(box, coin.x, coin.y);
      if (distance <= stats.pickupRange || this.stage === 'klar') coin.pulled = true;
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
      if (!isHidden(enemy) && overlaps(box, enemy)) this.hurtPlayer(START.enemyDamage);
    });
    if (this.boss) {
      const dangers: Box[] = [this.boss, ...dangerZones(this.boss)];
      if (dangers.some((danger) => overlaps(box, danger))) this.hurtPlayer(START.enemyDamage);
    }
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
    if (this.level?.content.ground === 'is') glidePlayer(player, control.move, dt);
    else movePlayer(player, control.move, dt, this.flow);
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
        if (!shot.active || isEntering(enemy) || isHidden(enemy)) return;
        if (!overlaps(shot, enemy)) return;
        shot.active = false;
        this.damageEnemy(enemy, shot.damage);
      });
      if (this.boss && shot.active && overlaps(shot, this.boss)) {
        shot.active = false;
        this.damageBoss(this.boss, shot.damage);
      }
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
      if (enemy.hornCount === player.hornCount || isHidden(enemy)) return;
      if (!overlaps(horns, enemy)) return;
      enemy.hornCount = player.hornCount;
      this.damageEnemy(enemy, stats.hornDamage);
    });
    const { boss } = this;
    if (boss && boss.hornCount !== player.hornCount && overlaps(horns, boss)) {
      boss.hornCount = player.hornCount;
      this.damageBoss(boss, stats.hornDamage);
    }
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
