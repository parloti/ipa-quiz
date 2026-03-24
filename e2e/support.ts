import type { Locator, Page } from '@playwright/test';

import { expect } from '@playwright/test';

const createTestEmail = (): string =>
  `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 10)}@example.com`;

const expectHomePage = async (page: Page): Promise<void> => {
  await expect.soft(page).toHaveTitle(/ipaquiz/iu);
  await expect
    .soft(page.getByRole('heading', { name: 'Available Quizzes' }))
    .toBeVisible();
  await expect.soft(page.getByTestId('quiz-list')).toBeVisible();
};

const expectLoginPage = async (page: Page): Promise<void> => {
  await expect.soft(page).toHaveURL(/\/login(?:\?.+)?$/u);
  await expect.soft(page.getByTestId('login-card')).toBeVisible();
};

const expectSignedInIdentity = async (
  page: Page,
  expectedIdentity: string,
): Promise<void> => {
  await expect
    .soft(page.getByTestId('login-current-user'))
    .toContainText(expectedIdentity);
  await expect.soft(page.getByTestId('login-sign-out')).toBeVisible();
};

const expectQuizHomePage = async (page: Page): Promise<void> => {
  await expect.soft(page).toHaveURL(/\/quiz-home\/quiz-1$/u);
  await expect.soft(page.getByTestId('quiz-home-page')).toBeVisible();
  await expect
    .soft(page.getByRole('heading', { name: 'Quiz Stats' }))
    .toBeVisible();
};

const expectQuizPage = async (page: Page): Promise<void> => {
  await expect.soft(page).toHaveURL(/\/quiz\/quiz-1$/u);
  await expect.soft(page.getByTestId('quiz-page')).toBeVisible();
  await expect
    .soft(page.getByRole('heading', { name: 'IPA Vowels' }))
    .toBeVisible();
};

const firstQuizOption = async (page: Page): Promise<Locator> => {
  const [firstOption] = await page
    .locator('[data-testid^="quiz-option-"]')
    .all();

  if (firstOption === void 0) {
    throw new Error('Expected at least one quiz option.');
  }

  return firstOption;
};

const openHomePage = async (page: Page): Promise<void> => {
  await page.goto('/');
  await expectHomePage(page);
};

const openLoginPage = async (page: Page): Promise<void> => {
  await openHomePage(page);
  await page.getByTestId('app-account-button').click();
  await expectLoginPage(page);
};

const openQuizHomePage = async (page: Page): Promise<void> => {
  await openHomePage(page);
  await page.getByTestId('quiz-card-quiz-1').click();
  await expectQuizHomePage(page);
};

const registerUser = async (
  page: Page,
  email: string,
  password: string,
): Promise<void> => {
  await openLoginPage(page);
  await page.getByRole('tab', { name: 'Register' }).click();
  await page.getByTestId('register-email').fill(email);
  await page.getByTestId('register-password').fill(password);
  await page.getByTestId('register-submit').click();
  await expectLoginPage(page);
  await expectSignedInIdentity(page, email);
  await expect
    .soft(page.getByTestId('auth-verification-required'))
    .toBeVisible();
};

const signInWithEmail = async (
  page: Page,
  email: string,
  password: string,
): Promise<void> => {
  await openLoginPage(page);
  await page.getByRole('tab', { name: 'Sign In' }).click();
  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
};

const signOutFromLoginPage = async (page: Page): Promise<void> => {
  await openLoginPage(page);
  await page.getByTestId('login-sign-out').click();
  await expect.soft(page.getByTestId('login-google')).toBeVisible();
};

const expectAuthFailureMessage = async (page: Page): Promise<void> => {
  await expect
    .soft(page.locator('mat-snack-bar-container'))
    .toContainText(
      'Email or password was not accepted. Check your credentials and try again.',
    );
};

const reloadAndReturnToAccountScreen = async (page: Page): Promise<void> => {
  await page.reload();
  await expectHomePage(page);
  await page.getByTestId('app-account-button').click();
  await expectLoginPage(page);
};

const fillLoginForm = async (page: Page): Promise<void> => {
  await page.getByTestId('login-email').fill('user@example.com');
  await page.getByTestId('login-password').fill('secret1');
};

const fillRegisterForm = async (page: Page): Promise<void> => {
  await page.getByTestId('register-email').fill(createTestEmail());
  await page.getByTestId('register-password').fill('secret1');
};

const validateLoginFormState = async (page: Page): Promise<void> => {
  const loginButton = page.getByTestId('login-submit');

  await expect.soft(page.getByTestId('login-google')).toBeVisible();
  await expect.soft(page.getByTestId('login-anonymous')).toBeVisible();
  await expect.soft(loginButton).toBeDisabled();
  await fillLoginForm(page);
  await expect.soft(loginButton).toBeEnabled();
};

const validateRegisterFormState = async (page: Page): Promise<void> => {
  await page.getByRole('tab', { name: 'Register' }).click();

  const registerButton = page.getByTestId('register-submit');

  await expect.soft(registerButton).toBeDisabled();
  await fillRegisterForm(page);
  await expect.soft(registerButton).toBeEnabled();
};

const startQuizPractice = async (page: Page): Promise<void> => {
  await expect.soft(page.getByTestId('quiz-home-total-stats')).toBeVisible();
  await expect.soft(page.getByTestId('quiz-home-chart')).toBeVisible();
  await page.getByTestId('quiz-home-practice').click();
  await expectQuizPage(page);
};

const expectQuizPracticeScreen = async (page: Page): Promise<void> => {
  await expect.soft(page.getByTestId('quiz-prompt')).toBeVisible();
  await expect.soft(page.getByTestId('quiz-chart')).toBeVisible();
  await expect.soft(page.getByTestId('quiz-options')).toBeVisible();
};

const answerCurrentQuestion = async (page: Page): Promise<void> => {
  const verifyButton = page.getByTestId('quiz-verify');
  const option = await firstQuizOption(page);

  await option.click();
  await expect.soft(verifyButton).toBeEnabled();
  await verifyButton.click();
};

const inspectSoundControls = async (page: Page): Promise<boolean> => {
  const soundPlayers = await page.getByTestId('sound-player-play').all();
  const audioPlayers = await page.getByTestId('sound-player-audio').all();
  const [soundPlayer] = soundPlayers;
  const [audioPlayer] = audioPlayers;

  if (soundPlayer === void 0 || audioPlayer === void 0) {
    return false;
  }

  await expect.soft(soundPlayer).toBeVisible();
  await expect.soft(audioPlayer).toHaveAttribute('src', /.+/u);
  return true;
};

const stepToNextQuestion = async (page: Page): Promise<boolean> => {
  await answerCurrentQuestion(page);

  const nextButton = page.getByTestId('quiz-next');
  if (!(await nextButton.isVisible())) {
    return false;
  }

  await nextButton.click();
  return true;
};

const findQuizSoundControls = async (
  page: Page,
  remainingAttempts: number,
): Promise<void> => {
  if (await inspectSoundControls(page)) {
    return;
  }

  if (remainingAttempts === 0 || !(await stepToNextQuestion(page))) {
    throw new Error(
      'Expected to find quiz sound controls within five questions.',
    );
  }

  await findQuizSoundControls(page, remainingAttempts - 1);
};

const validateAuthForms = async (page: Page): Promise<void> => {
  await validateLoginFormState(page);
  await validateRegisterFormState(page);
};

const verifyQuizPracticeFlow = async (page: Page): Promise<void> => {
  const previousButton = page.getByTestId('quiz-previous');

  await startQuizPractice(page);
  await expect.soft(previousButton).toBeDisabled();
  await expectQuizPracticeScreen(page);
  await answerCurrentQuestion(page);

  const nextButton = page.getByTestId('quiz-next');

  await expect.soft(nextButton).toBeEnabled();
  await nextButton.click();
  await expect.soft(previousButton).toBeEnabled();
};

const verifyQuizSoundControls = async (page: Page): Promise<void> => {
  await expectQuizPage(page);
  await findQuizSoundControls(page, 5);
};

const waitForServiceWorkerControl = async (page: Page): Promise<void> => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
};

export {
  createTestEmail,
  expectAuthFailureMessage,
  expectHomePage,
  expectLoginPage,
  expectSignedInIdentity,
  openHomePage,
  openLoginPage,
  openQuizHomePage,
  registerUser,
  reloadAndReturnToAccountScreen,
  signInWithEmail,
  signOutFromLoginPage,
  validateAuthForms,
  verifyQuizPracticeFlow,
  verifyQuizSoundControls,
  waitForServiceWorkerControl,
};
