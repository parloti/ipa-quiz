import type { MockInstance } from 'vitest';

import { MatSnackBar } from '@angular/material/snack-bar';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LoginComponentTestContext } from './login.component.spec.utilities';

import { LoginComponent } from './login.component';
import {
  buildUser,
  createTestContext,
  getRequiredElement,
  mockSuccessfulRegistration,
  renderComponent,
  setQueryParameters,
  settleFixture,
  submitForm,
} from './login.component.spec.utilities';

const authUnavailableMessage =
  'Authentication is currently unavailable. Please try again later.';

const expectAuthUnavailableSnackBar = (snackBarOpen: MockInstance): void => {
  expect(snackBarOpen).toHaveBeenCalledWith(authUnavailableMessage, 'Close', {
    duration: 3000,
  });
};

const spyOnSnackBarOpen = (): MockInstance =>
  vi.spyOn(MatSnackBar.prototype, 'open');

describe(LoginComponent, () => {
  let context: LoginComponentTestContext;

  beforeEach(async () => {
    vi.restoreAllMocks();
    context = await createTestContext();
  });

  describe('password recovery', () => {
    it('shows the password recovery screen from the sign-in form', async () => {
      const { fixture, host } = await renderComponent(context.fixtureReference);
      const forgotPasswordButton = getRequiredElement(
        host,
        '[data-testid="login-forgot-password"]',
      ) as HTMLButtonElement;

      forgotPasswordButton.click();
      fixture.detectChanges();

      expect(
        host.querySelector('[data-testid="password-recovery-page"]'),
      ).not.toBeNull();
    });

    it('confirms password recovery requests without exposing account existence', async () => {
      const { component, fixture, host } = await renderComponent(
        context.fixtureReference,
      );

      component.showPasswordRecovery();
      component.passwordRecoveryForm.setValue({ email: 'user@example.com' });
      fixture.detectChanges();
      await submitForm(fixture, '[data-testid="password-recovery-form"]');

      expect(context.authMock.sendPasswordResetEmail).toHaveBeenCalledWith(
        'user@example.com',
      );
      expect(
        host.querySelector('[data-testid="password-recovery-confirmation"]'),
      ).not.toBeNull();
    });

    it('confirms password recovery requests for plain object user-not-found errors', async () => {
      context.authMock.sendPasswordResetEmail.mockRejectedValue({
        code: 'AUTH/USER-NOT-FOUND',
        message: 'provider message',
      });

      const { component, fixture, host } = await renderComponent(
        context.fixtureReference,
      );

      component.showPasswordRecovery();
      component.passwordRecoveryForm.setValue({ email: 'user@example.com' });
      fixture.detectChanges();
      await submitForm(fixture, '[data-testid="password-recovery-form"]');

      expect(context.authMock.sendPasswordResetEmail).toHaveBeenCalledWith(
        'user@example.com',
      );
      expect(
        host.querySelector('[data-testid="password-recovery-confirmation"]'),
      ).not.toBeNull();
    });
  });

  describe('registration and verification', () => {
    it('shows verification guidance for signed-in but unverified users', async () => {
      context.authMock.user$.next(
        buildUser({ emailVerified: false, isAnonymous: false, uid: 'user-2' }),
      );

      const { host } = await renderComponent(context.fixtureReference);

      expect(
        host.querySelector('[data-testid="auth-verification-required"]'),
      ).not.toBeNull();
    });

    it('keeps newly registered users on the account screen with verification guidance', async () => {
      mockSuccessfulRegistration(context.authMock);

      const { component, fixture, host } = await renderComponent(
        context.fixtureReference,
      );

      component.registerForm.setValue({
        email: 'new-user@example.com',
        password: 'secret1',
      });

      await component.onRegister();
      await settleFixture(fixture);

      expect(context.authMock.signUpWithEmail).toHaveBeenCalledWith(
        'new-user@example.com',
        'secret1',
      );
      expect(context.routerMock.navigate).not.toHaveBeenCalled();
      expect(
        host.querySelector('[data-testid="auth-registration-confirmation"]'),
      ).not.toBeNull();
    });
  });

  describe('post-auth routing', () => {
    it('returns email sign-in users to the requested destination', async () => {
      setQueryParameters(context.routeMock, {
        returnUrl: '/quiz-home/quiz-1',
      });

      const { component } = await renderComponent(context.fixtureReference);

      component.loginForm.setValue({
        email: 'learner@example.com',
        password: 'secret1',
      });

      await component.onLogin();

      expect(context.authMock.signInWithEmail).toHaveBeenCalledWith(
        'learner@example.com',
        'secret1',
      );
      expect(context.routerMock.navigateByUrl).toHaveBeenCalledWith(
        '/quiz-home/quiz-1',
      );
    });

    it('keeps unverified email sign-in users on the account screen with verification guidance', async () => {
      setQueryParameters(context.routeMock, {
        returnUrl: '/quiz-home/quiz-1',
      });
      context.authMock.signInWithEmail.mockImplementation(() => {
        context.authMock.user$.next(
          buildUser({
            emailVerified: false,
            isAnonymous: false,
            uid: 'user-5',
          }),
        );

        return void 0;
      });

      const { component, fixture, host } = await renderComponent(
        context.fixtureReference,
      );

      component.loginForm.setValue({
        email: 'learner@example.com',
        password: 'secret1',
      });

      await component.onLogin();
      await settleFixture(fixture);

      expect(context.routerMock.navigateByUrl).not.toHaveBeenCalled();
      expect(
        host.querySelector('[data-testid="auth-verification-required"]'),
      ).not.toBeNull();
    });

    it('keeps unverified Google sign-in users on the account screen with verification guidance', async () => {
      context.authMock.signInWithGoogle.mockImplementation(() => {
        context.authMock.user$.next(
          buildUser({
            emailVerified: false,
            isAnonymous: false,
            uid: 'user-6',
          }),
        );

        return void 0;
      });

      const { component, fixture, host } = await renderComponent(
        context.fixtureReference,
      );

      await component.googleLogin();
      await settleFixture(fixture);

      expect(context.routerMock.navigateByUrl).not.toHaveBeenCalled();
      expect(
        host.querySelector('[data-testid="auth-verification-required"]'),
      ).not.toBeNull();
    });

    it('falls back to home when an unsafe return target is provided', async () => {
      setQueryParameters(context.routeMock, {
        returnUrl: 'https://example.com/escape',
      });

      const { component } = await renderComponent(context.fixtureReference);

      await component.anonymousLogin();

      expect(context.authMock.signInAnonymously).toHaveBeenCalledWith();
      expect(context.routerMock.navigateByUrl).toHaveBeenCalledWith('/');
    });
  });

  describe('logout', () => {
    it('shows an error instead of rejecting when logout fails', async () => {
      const snackBarOpen = spyOnSnackBarOpen();

      context.authMock.signOut.mockRejectedValue(
        new Error(authUnavailableMessage),
      );

      const { component } = await renderComponent(context.fixtureReference);

      await expect(component.logout()).resolves.toBeUndefined();

      expectAuthUnavailableSnackBar(snackBarOpen);
    });
  });
});
