import _default from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [_default()],
  test: {
    isolate: true,
    restoreMocks: true,
    setupFiles: './src/test.ts',
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
