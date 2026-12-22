import type { BuiltLevel } from '../config/levels';
import type { World } from '../systems/world';

/**
 * Hjälp för webbläsartesterna. `__TESTLAGE__` är falskt i den publicerade versionen,
 * och då tas all kod som bara används här bort när spelet byggs.
 */
interface TestOptions {
  /** Banans längd i sekunder. */
  seconds: number | null;
  health: number | null;
  bossHealth: number | null;
}

function readOptions(): TestOptions {
  const params = new URLSearchParams(window.location.search);
  const read = (name: string): number | null => {
    const value = params.get(name);
    return value === null ? null : Number(value);
  };
  return {
    seconds: read('testlage-sekunder'),
    health: read('testlage-halsa'),
    bossHealth: read('testlage-boss'),
  };
}

export function shortenForTest(level: BuiltLevel): BuiltLevel {
  if (!__TESTLAGE__) return level;
  const { seconds } = readOptions();
  if (seconds === null) return level;
  const { content } = level;
  return {
    ...level,
    content: {
      ...content,
      seconds,
      waves: content.waves.filter((wave) => wave.at < seconds),
      obstacles: content.obstacles.filter((row) => row.at < seconds),
    },
  };
}

export function prepareWorldForTest(world: World): void {
  if (!__TESTLAGE__) return;
  const { health, bossHealth } = readOptions();
  if (health !== null) world.player.health = health;
  (window as unknown as { testlageVarld: World }).testlageVarld = world;
  if (bossHealth === null) return;
  const timer = window.setInterval(() => {
    if (!world.boss) return;
    world.boss.health = Math.min(world.boss.health, bossHealth);
    window.clearInterval(timer);
  }, 50);
}
