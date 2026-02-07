import chalk from "chalk";
import { execSync } from "node:child_process";

const MS_PER_SEC = 1000;

const logBanner = (): void => {
  console.log(chalk.bold.underline.bgRed.inverse(">>>>> WARNING <<<<<\n"));
  console.log(
    `${chalk.red("Running")}${chalk.bold(' "lint-staged"')}${chalk.red("!")}
`,
  );
  console.log(
    `${chalk.bold.underline.red("DO NOT")}${chalk.red(" change repository files while")}${chalk.bold(
      ' "lint-staged"',
    )}${chalk.red(" is running!\n")}`,
  );
};

const logSuccess = (getTimeDiff: () => string): void => {
  console.log(
    `${chalk.bold.green('"lint-staged"')}${chalk.reset()}${chalk.green(
      " executed!",
    )}`,
  );
  console.log("Files can already be changed.");
  console.log(`"lint-staged" executed in ${getTimeDiff()}`);
};

const runLintStagedCommand = (getTimeDiff: () => string): void => {
  try {
    execSync(
      `set NODE_OPTIONS="--experimental-strip-types" && npx lint-staged --config lint-staged.config.ts`,
      {
        stdio: "inherit",
      },
    );
    logSuccess(getTimeDiff);
  } catch (error) {
    const message = `"lint-staged" ${chalk.bold.underline.red("FAILED")} in ${getTimeDiff()}`;
    console.error(message);
    throw error;
  }
};

const runLintStaged = (): void => {
  const start = Date.now();
  const getTimeDiff = (): string =>
    `${String((Date.now() - start) / MS_PER_SEC)}s`;

  logBanner();
  runLintStagedCommand(getTimeDiff);
};

runLintStaged();
