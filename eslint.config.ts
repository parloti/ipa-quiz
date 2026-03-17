import { config } from '@codeperfect/eslint-config';
import { defineConfig } from 'eslint/config';

const codeperfectConfig = await config({
  disabledPlugins: ['jasmine', 'jest'],
  rules: {
    'new-cap': 'off',
  },
});

export default defineConfig([
  ...codeperfectConfig,
  {
    files: ['scripts/**/*.ts', 'lint-staged.ts'],
    rules: {
      'import-x/no-nodejs-modules': 'off',
      'no-console': 'off',
    },
  },
  {
    files: ['src/@types/**/*.d.ts'],
    rules: {
      'codeperfect/require-test-companion': 'off',
    },
  },
]);
