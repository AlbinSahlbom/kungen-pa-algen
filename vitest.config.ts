import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: { __TESTLAGE__: 'false' },
  test: { include: ['tests/enhet/**/*.test.ts'] },
});
