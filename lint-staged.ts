import chalk from 'chalk';
import { execSync } from 'node:child_process';

const MS_PER_SEC = 1000;
const start = Date.now();
const { error, log } = console;

const getTimeDiff = (): string =>
  `${String((Date.now() - start) / MS_PER_SEC)}s`;

log(chalk.bold.underline.bgRed.inverse('>>>>> WARNING <<<<<\n'));

log(`${chalk.red('Running')}${chalk.bold(' "lint-staged"')}${chalk.red('!')}
`);

log(
  `${chalk.bold.underline.red('DO NOT')}${chalk.red(' change repository files while')}${chalk.bold(
    ' "lint-staged"',
  )}${chalk.red(' is running!\n')}`,
);

try {
  execSync(
    `set NODE_OPTIONS="--experimental-strip-types" && npx lint-staged --config lint-staged.config.ts`,
    {
      stdio: 'inherit',
    },
  );

  log(
    `${chalk.bold.green('"lint-staged"')}${chalk.reset()}${chalk.green(
      ' executed!',
    )}`,
  );
  log('Files can already be changed.');

  log(`"lint-staged" executed in ${getTimeDiff()}`);
} catch {
  const message = `"lint-staged" ${chalk.bold.underline.red('FAILED')} in ${getTimeDiff()}`;
  error(message);
  throw new Error(message);
}
