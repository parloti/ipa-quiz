import { expect, test } from '@playwright/test';
import { test } from 'vitest';

test('homepage lists quizzes and opens quiz practice', async ({ page }) => {
  await page.goto('/');

  await expect.soft(page).toHaveTitle(/IpaQuiz/i);
  await expect
    .soft(page.getByRole('heading', { name: 'Available Quizzes' }))
    .toBeVisible();

  const quizItem = page.locator('li', { hasText: 'IPA Vowels' });

  await expect.soft(quizItem).toBeVisible();

  await quizItem.click();

  await expect.soft(page).toHaveURL(/\/quiz-home\/quiz-1$/);
  await expect
    .soft(page.getByRole('heading', { name: 'Quiz Stats' }))
    .toBeVisible();

  await page.getByRole('button', { name: 'Practice' }).click();

  await expect.soft(page).toHaveURL(/\/quiz\/quiz-1$/);
  await expect
    .soft(page.getByRole('heading', { name: 'IPA Vowels' }))
    .toBeVisible();

  const firstOption = page.getByRole('radio').first();
  await firstOption.click();
  const verifyButton = page.getByRole('button', { name: 'Verify' });

  await expect.soft(verifyButton).toBeEnabled();

  await verifyButton.click();

  const nextButton = page.getByRole('button', { name: 'Next' });

  await expect.soft(nextButton).toBeEnabled();
});

test('login page shows auth options and validation', async ({ page }) => {
  await page.goto('/login');

  await expect
    .soft(page.getByRole('button', { name: /sign in with google/i }))
    .toBeVisible();
  await expect
    .soft(page.getByRole('button', { name: /continue anonymously/i }))
    .toBeVisible();

  await page.getByRole('tab', { name: 'Sign In' }).click();
  const loginButton = page.getByRole('button', { name: 'Log In' });

  await expect.soft(loginButton).toBeDisabled();

  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('secret');

  await expect.soft(loginButton).toBeEnabled();

  await page.getByRole('tab', { name: 'Register' }).click();
  const registerButton = page.getByRole('button', { name: 'Sign Up' });

  await expect.soft(registerButton).toBeDisabled();

  await page.getByLabel('Email').fill('new@example.com');
  await page.getByLabel('Password').fill('newsecret');

  await expect.soft(registerButton).toBeEnabled();
});

test('top bar account button opens login', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'account_circle' }).click();

  await expect.soft(page).toHaveURL(/\/login$/);
  await expect
    .soft(page.getByRole('heading', { name: 'Account' }))
    .toBeVisible();
});
