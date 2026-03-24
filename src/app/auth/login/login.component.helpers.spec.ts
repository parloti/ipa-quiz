import { FormControl } from '@angular/forms';
import { FirebaseError } from 'firebase/app';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  emailAlreadyInUseErrorCode,
  emailValidator,
  expiredActionCodeErrorCode,
  getErrorCode,
  getErrorMessage,
  getErrorText,
  invalidActionCodeErrorCode,
  invalidCredentialErrorCode,
  invalidLoginCredentialsErrorCode,
  requiredValidator,
  userNotFoundErrorCode,
  wrongPasswordErrorCode,
} from './login.component.helpers';

describe('login.component.helpers', () => {
  let control: FormControl<string>;

  beforeEach(() => {
    control = new FormControl('', { nonNullable: true });
  });

  describe('error mapping', () => {
    it('returns a generic fallback message for unknown errors', () => {
      expect(getErrorMessage('unexpected')).toBe(
        'Something went wrong. Please try again.',
      );
    });

    it('maps invalid credential errors to stable sign-in guidance', () => {
      expect(
        getErrorMessage(
          new FirebaseError(invalidCredentialErrorCode, 'provider message'),
        ),
      ).toBe(
        'Email or password was not accepted. Check your credentials and try again.',
      );
    });

    it('maps emulator invalid login errors to stable sign-in guidance', () => {
      expect(
        getErrorMessage(
          new FirebaseError(
            invalidLoginCredentialsErrorCode,
            'provider message',
          ),
        ),
      ).toBe(
        'Email or password was not accepted. Check your credentials and try again.',
      );
    });

    it('maps wrong password errors to stable sign-in guidance', () => {
      expect(
        getErrorMessage(
          new FirebaseError(wrongPasswordErrorCode, 'provider message'),
        ),
      ).toBe(
        'Email or password was not accepted. Check your credentials and try again.',
      );
    });

    it('reads Firebase-style error codes from plain objects', () => {
      expect(
        getErrorCode({
          code: 'AUTH/INVALID-LOGIN-CREDENTIALS',
          message: 'provider message',
        }),
      ).toBe(invalidLoginCredentialsErrorCode);
    });

    it('normalizes user-not-found codes from plain objects', () => {
      expect(
        getErrorCode({
          code: 'AUTH/USER-NOT-FOUND',
          message: 'provider message',
        }),
      ).toBe(userNotFoundErrorCode);
    });

    it('normalizes password reset action codes from plain objects', () => {
      expect(
        getErrorCode({
          code: 'AUTH/INVALID-ACTION-CODE',
          message: 'provider message',
        }),
      ).toBe(invalidActionCodeErrorCode);

      expect(
        getErrorCode({
          code: 'AUTH/EXPIRED-ACTION-CODE',
          message: 'provider message',
        }),
      ).toBe(expiredActionCodeErrorCode);
    });

    it('reads error text from plain objects', () => {
      expect(getErrorText({ message: 'plain object message' })).toBe(
        'plain object message',
      );
    });

    it('maps duplicate registration errors to stable account guidance', () => {
      expect(
        getErrorMessage(
          new FirebaseError(emailAlreadyInUseErrorCode, 'provider message'),
        ),
      ).toBe(
        'An account already exists for this email. Sign in instead or reset your password.',
      );
    });
  });

  describe('validators', () => {
    it('validates required and email inputs for auth forms', () => {
      expect(requiredValidator(control)?.['required']).toBe(true);

      control.setValue('invalid-email');

      expect(emailValidator(control)?.['email']).toBeDefined();
    });

    it('keeps the user-not-found code stable for recovery handling', () => {
      expect(userNotFoundErrorCode).toBe('auth/user-not-found');
    });
  });
});
