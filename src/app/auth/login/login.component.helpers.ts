import type { ValidatorFn } from '@angular/forms';

import { Validators } from '@angular/forms';
import { FirebaseError } from 'firebase/app';

type AccountMode = 'auth' | 'password-recovery' | 'password-reset';
type PasswordResetStatus =
  | 'idle'
  | 'invalid'
  | 'ready'
  | 'success'
  | 'validating';

const userNotFoundErrorCode = 'auth/user-not-found';
const invalidCredentialErrorCode = 'auth/invalid-credential';
const invalidLoginCredentialsErrorCode = 'auth/invalid-login-credentials';
const emailAlreadyInUseErrorCode = 'auth/email-already-in-use';
const expiredActionCodeErrorCode = 'auth/expired-action-code';
const invalidActionCodeErrorCode = 'auth/invalid-action-code';
const invalidEmailErrorCode = 'auth/invalid-email';
const networkRequestFailedErrorCode = 'auth/network-request-failed';
const popupClosedByUserErrorCode = 'auth/popup-closed-by-user';
const tooManyRequestsErrorCode = 'auth/too-many-requests';
const wrongPasswordErrorCode = 'auth/wrong-password';

const firebaseErrorMessages: Record<string, string> = {
  [emailAlreadyInUseErrorCode]:
    'An account already exists for this email. Sign in instead or reset your password.',
  [invalidCredentialErrorCode]:
    'Email or password was not accepted. Check your credentials and try again.',
  [invalidEmailErrorCode]: 'Enter a valid email address.',
  [invalidLoginCredentialsErrorCode]:
    'Email or password was not accepted. Check your credentials and try again.',
  [networkRequestFailedErrorCode]:
    'Network error. Check your connection and try again.',
  [popupClosedByUserErrorCode]:
    'Google sign-in was canceled before completion.',
  [tooManyRequestsErrorCode]: 'Too many attempts. Wait a moment and try again.',
  [wrongPasswordErrorCode]:
    'Email or password was not accepted. Check your credentials and try again.',
};

const getErrorCode = (error: unknown): string | undefined => {
  if (error instanceof FirebaseError) {
    return error.code.toLowerCase();
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code.toLowerCase();
  }

  return void 0;
};

const getErrorText = (error: unknown): string | undefined => {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return void 0;
};

const getErrorMessage = (error: unknown): string => {
  const errorCode = getErrorCode(error);

  if (errorCode !== void 0) {
    return (
      firebaseErrorMessages[errorCode] ??
      'We could not complete that account action. Please try again.'
    );
  }

  const errorText = getErrorText(error);

  if (errorText !== void 0) {
    return errorText;
  }

  return 'Something went wrong. Please try again.';
};

// eslint-disable-next-line @typescript-eslint/unbound-method -- Angular Validators.required is a static ValidatorFn
const requiredValidator: ValidatorFn = Validators.required;
const minLength6Validator: ValidatorFn = Validators.minLength(6);
const emailValidator: ValidatorFn = control => Validators.email(control);

export {
  emailAlreadyInUseErrorCode,
  emailValidator,
  expiredActionCodeErrorCode,
  getErrorCode,
  getErrorMessage,
  getErrorText,
  invalidActionCodeErrorCode,
  invalidCredentialErrorCode,
  invalidLoginCredentialsErrorCode,
  minLength6Validator,
  requiredValidator,
  userNotFoundErrorCode,
  wrongPasswordErrorCode,
};

export type { AccountMode, PasswordResetStatus };
