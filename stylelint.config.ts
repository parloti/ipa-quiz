import type { Config } from 'stylelint';

export default {
  extends: [
    'stylelint-config-standard-scss',
    'stylelint-config-prettier-scss',
    'stylelint-prettier/recommended',
  ],
  ignoreFiles: [
    '**/.angular/**/*',
    '**/reports/**/*',
    '**/dist/**/*',
    '**/docs/**/*',
    '**/coverage/**/*',
  ],
  plugins: ['stylelint-order'],
  rules: {
    'no-empty-source': void 0,
    'order/properties-alphabetical-order': true,
    'selector-pseudo-element-no-unknown': [
      true,
      { ignorePseudoElements: ['ng-deep'] },
    ],
  },
} satisfies Config;
