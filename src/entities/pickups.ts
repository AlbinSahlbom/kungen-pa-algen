import { DISPLAY } from '../config/display';
import { COIN, ITEM_EFFECT, ITEMS, ITEM_IDS, type ItemId } from '../config/items';
import { Pool, type Pooled } from '../systems/pool';
import type { Random } from '../systems/random';
import { aim } from './enemies';

export interface Coin extends Pooled {
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  pulled: boolean;
  age: number;
}

export interface Item extends Pooled {
  id: ItemId;
  x: number;
  y: number;
  halfW: number;
  halfH: number;
}

export function createCoinPool(): Pool<Coin> {
  return new Pool(() => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    value: 1,
    pulled: false,
    age: 0,
  }));
}

export function createItemPool(): Pool<Item> {
  const size = ITEM_EFFECT.halfSize;
  return new Pool(() => ({ active: false, id: 'hjarta', x: 0, y: 0, halfW: size, halfH: size }));
}

/** Delar upp en summa i så få mynt som möjligt. */
export function splitCoins(amount: number): number[] {
  const big = Math.floor(amount / COIN.bigValue);
  const small = amount % COIN.bigValue;
  return [...Array<number>(big).fill(COIN.bigValue), ...Array<number>(small).fill(1)];
}

export function dropCoins(
  pool: Pool<Coin>,
  x: number,
  y: number,
  amount: number,
  random: Random,
): void {
  for (const value of splitCoins(amount)) {
    const angle = random.between(0, Math.PI * 2);
    const speed = random.between(0.3, 1) * COIN.burst;
    Object.assign(pool.take(), {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      value,
      pulled: false,
      age: 0,
    } satisfies Partial<Coin>);
  }
}

export function pickItem(random: Random): ItemId {
  const total = ITEM_IDS.reduce((sum, id) => sum + ITEMS[id].weight, 0);
  let left = random.between(0, total);
  for (const id of ITEM_IDS) {
    left -= ITEMS[id].weight;
    if (left < 0) return id;
  }
  return 'hjarta';
}

export function moveCoins(
  pool: Pool<Coin>,
  target: { x: number; y: number },
  scrollSpeed: number,
  dt: number,
): void {
  const edge = 34;
  pool.each((coin) => {
    coin.age += dt;
    if (coin.pulled) {
      Object.assign(coin, aim(coin, target, COIN.pull));
      coin.x += coin.vx * dt;
      coin.y += coin.vy * dt;
      return;
    }
    const slow = Math.exp(-COIN.drag * dt);
    coin.vx *= slow;
    coin.vy *= slow;
    coin.x = Math.min(DISPLAY.width - edge, Math.max(edge, coin.x + coin.vx * dt));
    coin.y += (coin.vy + scrollSpeed) * dt;
    if (coin.y > DISPLAY.height + 10) coin.active = false;
  });
}

export function moveItems(pool: Pool<Item>, scrollSpeed: number, dt: number): void {
  pool.each((item) => {
    item.y += scrollSpeed * dt;
    if (item.y > DISPLAY.height + 12) item.active = false;
  });
}
