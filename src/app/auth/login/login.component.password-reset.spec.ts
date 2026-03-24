import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LoginComponentTestContext } from './login.component.spec.utilities';

import {
  authUnavailableMessage,
  buildUser,
  createTestContext,
  expectAuthUnavailableSnackBar,
  getRequiredElement,
  renderComponent,
  setQueryParameters,
  settleFixture,
  spyOnSnackBarOpen,
  submitForm,
} from './login.component.spec.utilities';

describe('login password reset flows', () => {
  let context: LoginComponentTestContext;

  beforeEach(async () => {
    vi.restoreAllMocks();
    context = await createTestContext();
  });

  it('validates a password reset link and completes the reset flow', async () => {
    setQueryParameters(context.routeMock, { oobCode: 'reset-code' });
    context.authMock.verifyPasswordResetCode.mockResolvedValue(
      'user@example.com',
    );

    const { component, fixture, host } = await renderComponent(
      context.fixtureReference,
    );

    component.passwordResetForm.setValue({ password: 'secret1' });
    fixture.detectChanges();
    await submitForm(fixture, '[data-testid="password-reset-form"]');

    expect(context.authMock.verifyPasswordResetCode).toHaveBeenCalledWith(
      'reset-code',
    );
    expect(context.authMock.confirmPasswordReset).toHaveBeenCalledWith(
      'reset-code',
      'secret1',
    );
    expect(
      host.querySelector('[data-testid="password-reset-success"]'),
    ).not.toBeNull();
  });

  it('shows the invalid reset state when password update fails with an expired code', async () => {
    setQueryParameters(context.routeMock, { oobCode: 'reset-code' });
    context.authMock.verifyPasswordResetCode.mockResolvedValue(
      'user@example.com',
    );
    context.authMock.confirmPasswordReset.mockRejectedValue({
      code: 'AUTH/EXPIRED-ACTION-CODE',
      message: 'expired link',
    });

    const { component, fixture, host } = await renderComponent(
      context.fixtureReference,
    );

    component.passwordResetForm.setValue({ password: 'secret1' });
    fixture.detectChanges();
    await submitForm(fixture, '[data-testid="password-reset-form"]');

    expect(context.authMock.confirmPasswordReset).toHaveBeenCalledWith(
      'reset-code',
      'secret1',
    );
    expect(
      host.querySelector('[data-testid="password-reset-invalid"]'),
    ).not.toBeNull();
    expect(
      host.querySelector('[data-testid="password-reset-success"]'),
    ).toBeNull();
  });

  it('shows the password reset flow even when a user session is already restored', async () => {
    setQueryParameters(context.routeMock, { oobCode: 'reset-code' });
    context.authMock.verifyPasswordResetCode.mockResolvedValue(
      'user@example.com',
    );
    context.authMock.user$.next(buildUser({ uid: 'user-9' }));

    const { host } = await renderComponent(context.fixtureReference);

    expect(
      host.querySelector('[data-testid="password-reset-page"]'),
    ).not.toBeNull();
    expect(host.querySelector('[data-testid="login-current-user"]')).toBeNull();
  });

  it('shows the password recovery flow after requesting a new reset email with a restored session', async () => {
    setQueryParameters(context.routeMock, {
      oobCode: 'reset-code',
      returnUrl: '/quiz/quiz-1',
    });
    context.authMock.user$.next(buildUser({ uid: 'user-10' }));
    context.authMock.verifyPasswordResetCode.mockRejectedValue({
      code: 'AUTH/EXPIRED-ACTION-CODE',
      message: 'expired link',
    });

    const { fixture, host } = await renderComponent(context.fixtureReference);
    const requestNewResetEmailButton = getRequiredElement(
      host,
      '[data-testid="password-reset-request-new"]',
    ) as HTMLButtonElement;

    requestNewResetEmailButton.click();
    await settleFixture(fixture);

    expect(
      host.querySelector('[data-testid="password-recovery-page"]'),
    ).not.toBeNull();
    expect(host.querySelector('[data-testid="login-current-user"]')).toBeNull();
    expect(context.routerMock.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/quiz/quiz-1' },
      replaceUrl: true,
    });
  });

  it('returns to sign in when reset-link validation fails for reasons other than an invalid code', async () => {
    const snackBarOpen = spyOnSnackBarOpen();

    setQueryParameters(context.routeMock, {
      oobCode: 'reset-code',
      returnUrl: '/quiz-home/quiz-1',
    });
    context.authMock.verifyPasswordResetCode.mockRejectedValue(
      new Error(authUnavailableMessage),
    );

    const { host } = await renderComponent(context.fixtureReference);

    expect(
      host.querySelector('[data-testid="password-reset-invalid"]'),
    ).toBeNull();
    expect(host.querySelector('[data-testid="login-form"]')).not.toBeNull();
    expect(context.routerMock.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/quiz-home/quiz-1' },
      replaceUrl: true,
    });

    expectAuthUnavailableSnackBar(snackBarOpen);
  });
});
