import { test } from '@playwright/test';

import {
  openQuizHomePage,
  verifyQuizPracticeFlow,
  verifyQuizSoundControls,
} from './support';

test.describe('quiz flow', () => {
  // eslint-disable-next-line playwright/expect-expect -- assertions live in shared helper flows
  test('can start practice, verify an answer, and navigate questions', async ({
    page,
  }) => {
    await openQuizHomePage(page);
    await verifyQuizPracticeFlow(page);
  });

  // eslint-disable-next-line playwright/expect-expect -- assertions live in shared helper flows
  test('renders quiz sound controls when the prompt or options include audio', async ({
    page,
  }) => {
    await openQuizHomePage(page);
    await page.getByTestId('quiz-home-practice').click();
    await verifyQuizSoundControls(page);
  });
});
