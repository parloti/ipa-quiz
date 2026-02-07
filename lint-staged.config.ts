import type { Configuration } from "lint-staged";

export default {
  "!*.{css,scss,sass,htm,html,js,ts}": "npx prettier --ignore-unknown --write",
  "*.{css,scss,sass}": [
    "npx prettier --ignore-unknown --write",
    "npx stylelint --fix --max-warnings=0",
  ],
  "*.{htm,html}": [
    "npx htmlhint",
    "npx prettier --ignore-unknown --write",
    "npx eslint --max-warnings=0 --fix",
  ],
  "*.{js,ts}": [
    "npx prettier --ignore-unknown --write",
    "npx eslint --max-warnings=0 --fix",
  ],
} satisfies Configuration;
