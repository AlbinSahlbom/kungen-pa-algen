import { ASSET_GROUPS, type AssetGroup, type AssetGroupId } from '../assets/manifest';
import { LEVELS, type BuiltLevel } from '../config/levels';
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
  window.testlageVarld = world;
  if (bossHealth === null) return;
  const timer = window.setInterval(() => {
    if (!world.boss) return;
    world.boss.health = Math.min(world.boss.health, bossHealth);
    window.clearInterval(timer);
  }, 50);
}

/**
 * Gör den första obyggda banan spelbar som en kopia av bana 1 med egna adresser, så att testerna kan
 * stoppa just den banans filer.
 */
export function addTestLevel(): void {
  if (!__TESTLAGE__ || !new URLSearchParams(window.location.search).has('testlage-extra')) return;
  const [first] = LEVELS;
  const next = LEVELS.find((level) => level.content === null);
  if (!first?.content || !next) return;
  const mark = (url: string): string => `${url}?testbana`;
  const { images, atlases } = ASSET_GROUPS.bana1;
  const copy: AssetGroup = {
    images: Object.fromEntries(
      Object.entries(images).map(([key, url]) => [key.replace('bana1', 'testbana'), mark(url)]),
    ),
    atlases: { testbana: { image: mark(atlases.bana1.image), data: mark(atlases.bana1.data) } },
  };
  (ASSET_GROUPS as Record<string, AssetGroup>)['testbana'] = copy;
  next.content = { ...first.content, assets: 'testbana' as AssetGroupId };
}
