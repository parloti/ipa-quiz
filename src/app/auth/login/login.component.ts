import type { ValidatorFn } from '@angular/forms';

import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { FirebaseError } from 'firebase/app';

// eslint-disable-next-line import-x/max-dependencies -- Angular component with many Material imports
import { FirebaseAuthService } from '../../services';

const getErrorMessage = (error: unknown): string => {
  if (error instanceof FirebaseError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
};

// eslint-disable-next-line @typescript-eslint/unbound-method -- Angular Validators.required is a static ValidatorFn
const requiredValidator: ValidatorFn = Validators.required;
const minLength6Validator: ValidatorFn = Validators.minLength(6);
const emailValidator: ValidatorFn = control => Validators.email(control);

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
export class LoginComponent {
  private readonly fb = inject(FormBuilder).nonNullable;

  public readonly loginForm = this.fb.group({
    email: ['', [requiredValidator, emailValidator]],
    password: ['', [requiredValidator, minLength6Validator]],
  });

  public readonly registerForm = this.fb.group({
    email: ['', [requiredValidator, emailValidator]],
    password: ['', [requiredValidator, minLength6Validator]],
  });

  private readonly auth = inject(FirebaseAuthService);

  public readonly user$ = this.auth.user$;

  private readonly router = inject(Router);

  private readonly snackBar = inject(MatSnackBar);

  public async anonymousLogin(): Promise<void> {
    try {
      await this.auth.signInAnonymously();
      await this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(getErrorMessage(error), 'Close', {
        duration: 3000,
      });
    }
  }

  public async googleLogin(): Promise<void> {
    try {
      await this.auth.signInWithGoogle();
      await this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(getErrorMessage(error), 'Close', {
        duration: 3000,
      });
    }
  }

  public async logout(): Promise<void> {
    await this.auth.signOut();
  }

  public async onLogin(): Promise<void> {
    if (this.loginForm.invalid) {
      return;
    }
    const { email, password } = this.loginForm.getRawValue();
    try {
      await this.auth.signInWithEmail(email, password);
      await this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(getErrorMessage(error), 'Close', {
        duration: 3000,
      });
    }
  }

  public async onRegister(): Promise<void> {
    if (this.registerForm.invalid) {
      return;
    }
    const { email, password } = this.registerForm.getRawValue();
    try {
      await this.auth.signUpWithEmail(email, password);
      await this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(getErrorMessage(error), 'Close', {
        duration: 3000,
      });
    }
  }
}
