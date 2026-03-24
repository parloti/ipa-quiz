/* eslint-disable max-lines -- Account screen intentionally keeps auth, recovery, and verification flows together. */
/* eslint-disable import-x/max-dependencies -- Standalone Angular component imports multiple Material modules by design. */
import type { OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';

import type {
  AccountMode,
  PasswordResetStatus,
} from './login.component.helpers';

import { FirebaseAuthService } from '../../services';
import {
  emailValidator,
  getErrorCode,
  getErrorMessage,
  minLength6Validator,
  requiredValidator,
  userNotFoundErrorCode,
} from './login.component.helpers';
import { isInvalidPasswordResetError } from './login.component.password-reset';

@Component({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  selector: 'app-login',
  standalone: true,
  styleUrl: './login.component.scss',
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  private static readonly defaultReturnUrl = '/';

  private readonly fb = inject(FormBuilder).nonNullable;

  public readonly loginForm = this.fb.group({
    email: ['', [requiredValidator, emailValidator]],
    password: ['', [requiredValidator, minLength6Validator]],
  });

  public readonly mode = signal<AccountMode>('auth');

  public readonly passwordRecoveryForm = this.fb.group({
    email: ['', [requiredValidator, emailValidator]],
  });

  public readonly passwordRecoveryRequested = signal(false);

  public readonly passwordResetCode = signal<string | undefined>(void 0);

  public readonly passwordResetEmail = signal<string | undefined>(void 0);

  public readonly passwordResetForm = this.fb.group({
    password: ['', [requiredValidator, minLength6Validator]],
  });

  public readonly passwordResetStatus = signal<PasswordResetStatus>('idle');

  public readonly registerForm = this.fb.group({
    email: ['', [requiredValidator, emailValidator]],
    password: ['', [requiredValidator, minLength6Validator]],
  });

  public readonly registrationCompleted = signal(false);

  private readonly auth = inject(FirebaseAuthService);

  public readonly user$ = this.auth.user$;

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly snackBar = inject(MatSnackBar);

  private static isSafeReturnUrl(
    returnUrl: string | undefined,
  ): returnUrl is string {
    return (
      returnUrl !== void 0 &&
      returnUrl.startsWith('/') &&
      !returnUrl.startsWith('//')
    );
  }

  public async anonymousLogin(): Promise<void> {
    try {
      this.clearRegistrationState();
      await this.auth.signInAnonymously();
      await this.navigateAfterSuccessfulSignIn();
    } catch (error: unknown) {
      this.showError(error);
    }
  }

  public async completePasswordReset(): Promise<void> {
    if (!this.canSubmitPasswordReset()) {
      return;
    }

    const resetCode = this.getPasswordResetCode();
    if (resetCode === void 0) {
      return;
    }

    const { password } = this.passwordResetForm.getRawValue();

    try {
      await this.auth.confirmPasswordReset(resetCode, password);
      this.passwordResetStatus.set('success');
    } catch (error: unknown) {
      this.handlePasswordResetCompletionError(error);
    }
  }

  public async googleLogin(): Promise<void> {
    try {
      this.clearRegistrationState();
      await this.auth.signInWithGoogle();
      await this.handleSuccessfulSignIn();
    } catch (error: unknown) {
      this.showError(error);
    }
  }

  public async logout(): Promise<void> {
    try {
      this.clearRegistrationState();
      await this.auth.signOut();
    } catch (error: unknown) {
      this.showError(error);
    }
  }

  public ngOnInit(): void {
    void this.maybePreparePasswordReset();
  }

  public async onLogin(): Promise<void> {
    if (this.loginForm.invalid) {
      return;
    }
    const { email, password } = this.loginForm.getRawValue();
    try {
      this.clearRegistrationState();
      await this.auth.signInWithEmail(email, password);
      await this.handleSuccessfulSignIn();
    } catch (error: unknown) {
      this.showError(error);
    }
  }

  public async onRegister(): Promise<void> {
    if (this.registerForm.invalid) {
      return;
    }
    const { email, password } = this.registerForm.getRawValue();
    try {
      this.clearRegistrationState();
      await this.auth.signUpWithEmail(email, password);
      this.registrationCompleted.set(true);
      this.snackBar.open(
        'Account created. Check your email to verify it.',
        'Close',
        {
          duration: 3000,
        },
      );
    } catch (error: unknown) {
      this.showError(error);
    }
  }

  public async requestNewPasswordResetEmail(): Promise<void> {
    this.enterPasswordRecoveryMode(
      this.passwordResetEmail() ?? this.loginForm.getRawValue().email,
    );
    await this.replaceLoginUrl();
  }

  public async requestPasswordRecovery(): Promise<void> {
    if (this.passwordRecoveryForm.invalid) {
      return;
    }

    const { email } = this.passwordRecoveryForm.getRawValue();

    try {
      await this.auth.sendPasswordResetEmail(email);
      this.passwordRecoveryRequested.set(true);
    } catch (error: unknown) {
      if (getErrorCode(error) === userNotFoundErrorCode) {
        this.passwordRecoveryRequested.set(true);
        return;
      }

      this.showError(error);
    }
  }

  public async resendVerificationEmail(): Promise<void> {
    try {
      await this.auth.sendCurrentUserVerificationEmail();
      this.snackBar.open('Verification email sent.', 'Close', {
        duration: 3000,
      });
    } catch (error: unknown) {
      this.showError(error);
    }
  }

  public async returnToSignIn(): Promise<void> {
    this.clearPasswordResetState();
    this.clearRegistrationState();
    this.mode.set('auth');
    await this.replaceLoginUrl();
  }

  public showPasswordRecovery(): void {
    this.clearRegistrationState();
    this.enterPasswordRecoveryMode(this.loginForm.getRawValue().email);
  }

  public showSignIn(): void {
    this.clearRegistrationState();
    this.mode.set('auth');
    this.passwordRecoveryRequested.set(false);
  }

  private canSubmitPasswordReset(): boolean {
    return (
      this.passwordResetStatus() === 'ready' && !this.passwordResetForm.invalid
    );
  }

  private clearPasswordResetState(): void {
    this.passwordResetCode.set(void 0);
    this.passwordResetEmail.set(void 0);
    this.passwordResetForm.reset();
    this.passwordResetStatus.set('idle');
  }

  private clearRegistrationState(): void {
    this.registrationCompleted.set(false);
  }

  private enterPasswordRecoveryMode(email: string): void {
    this.clearPasswordResetState();
    this.mode.set('password-recovery');
    this.passwordRecoveryRequested.set(false);
    this.passwordRecoveryForm.patchValue({ email });
  }

  private getPasswordResetCode(): string | undefined {
    const resetCode = this.passwordResetCode();

    if (resetCode !== void 0) {
      return resetCode;
    }

    this.passwordResetStatus.set('invalid');
    return void 0;
  }

  private getResetCodeFromQuery(): string | undefined {
    return this.route.snapshot.queryParamMap.get('oobCode') ?? void 0;
  }

  private getReturnUrl(): string {
    const returnUrl =
      this.route.snapshot.queryParamMap.get('returnUrl') ?? void 0;

    return LoginComponent.isSafeReturnUrl(returnUrl)
      ? returnUrl
      : LoginComponent.defaultReturnUrl;
  }

  private getReturnUrlQueryParams(): undefined | { returnUrl: string } {
    const returnUrl =
      this.route.snapshot.queryParamMap.get('returnUrl') ?? void 0;

    return LoginComponent.isSafeReturnUrl(returnUrl) ? { returnUrl } : void 0;
  }

  private handlePasswordResetCompletionError(error: unknown): void {
    if (isInvalidPasswordResetError(error)) {
      this.passwordResetStatus.set('invalid');
      return;
    }

    this.showError(error);
  }

  private async handlePasswordResetValidationError(
    error: unknown,
  ): Promise<void> {
    if (isInvalidPasswordResetError(error)) {
      this.passwordResetStatus.set('invalid');
      return;
    }

    this.clearPasswordResetState();
    this.mode.set('auth');
    this.showError(error);
    await this.replaceLoginUrl();
  }

  private handlePasswordResetValidationSuccess(
    resetCode: string,
    email: string | undefined,
  ): void {
    if (email === void 0) {
      this.passwordResetStatus.set('invalid');
      return;
    }

    this.markPasswordResetAsReady(resetCode, email);
  }

  private async handleSuccessfulSignIn(): Promise<void> {
    if (this.shouldStayOnAccountScreenAfterSignIn()) {
      return;
    }

    await this.navigateAfterSuccessfulSignIn();
  }

  private markPasswordResetAsReady(resetCode: string, email: string): void {
    this.passwordResetCode.set(resetCode);
    this.passwordResetEmail.set(email);
    this.passwordResetStatus.set('ready');
  }

  private async maybePreparePasswordReset(): Promise<void> {
    const resetCode = this.preparePasswordResetValidation();

    if (resetCode === void 0) {
      return;
    }

    try {
      const email = await this.auth.verifyPasswordResetCode(resetCode);
      this.handlePasswordResetValidationSuccess(resetCode, email);
    } catch (error: unknown) {
      await this.handlePasswordResetValidationError(error);
    }
  }

  private async navigateAfterSuccessfulSignIn(): Promise<void> {
    await this.router.navigateByUrl(this.getReturnUrl());
  }

  private preparePasswordResetValidation(): string | undefined {
    const resetCode = this.getResetCodeFromQuery();

    if (resetCode === void 0) {
      return void 0;
    }

    this.clearPasswordResetState();
    this.mode.set('password-reset');
    this.passwordResetStatus.set('validating');
    return resetCode;
  }

  private async replaceLoginUrl(): Promise<void> {
    const queryParameters = this.getReturnUrlQueryParams();

    await this.router.navigate(['/login'], {
      ...(queryParameters === void 0 ? {} : { queryParams: queryParameters }),
      replaceUrl: true,
    });
  }

  private shouldStayOnAccountScreenAfterSignIn(): boolean {
    const user = this.auth.getCurrentUser();

    return user !== void 0 && !user.isAnonymous && !user.emailVerified;
  }

  private showError(error: unknown): void {
    this.snackBar.open(getErrorMessage(error), 'Close', { duration: 3000 });
  }
}
