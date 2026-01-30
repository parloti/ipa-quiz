import { config } from '@codeperfect/eslint-config';
import { defineConfig } from 'eslint/config';

const codeperfectConfig = await config({
  disabledPlugins: ['jasmine', 'jest'],
  rules: {
    'new-cap': ['error', { capIsNewExceptionPattern: '^@' }],
  },
});

export default defineConfig(codeperfectConfig);
