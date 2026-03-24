import {
  expiredActionCodeErrorCode,
  getErrorCode,
  invalidActionCodeErrorCode,
} from './login.component.helpers';

const invalidPasswordResetErrorCodes = new Set([
  expiredActionCodeErrorCode,
  invalidActionCodeErrorCode,
]);

const isInvalidPasswordResetError = (error: unknown): boolean => {
  const errorCode = getErrorCode(error);

  return errorCode !== void 0 && invalidPasswordResetErrorCodes.has(errorCode);
};

export { isInvalidPasswordResetError };
