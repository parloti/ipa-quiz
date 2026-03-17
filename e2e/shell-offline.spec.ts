import { test } from '@playwright/test';

import {
  expectHomePage,
  expectLoginPage,
  openHomePage,
  waitForServiceWorkerControl,
} from './support';

test.describe('shell and offline', () => {
  // eslint-disable-next-line playwright/expect-expect -- assertions live in shared helper flows
  test('account button opens login and back button returns home', async ({
    page,
  }) => {
    await openHomePage(page);
    await page.getByTestId('app-account-button').click();

    await expectLoginPage(page);

    await page.getByTestId('app-back-button').click();
    await expectHomePage(page);
  });

  // eslint-disable-next-line playwright/expect-expect -- assertions live in shared helper flows
  test('home page remains available offline after service worker takes control', async ({
    context,
    page,
  }) => {
    await waitForServiceWorkerControl(page);
    await context.setOffline(true);

    await page.goto('/');
    await expectHomePage(page);

    await context.setOffline(false);
  });
});
