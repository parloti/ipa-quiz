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
import { LogSignals } from 'src/app/utils/log-signals';

import { FirebaseAuthService } from '../../services/firebase-auth.service';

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
@LogSignals()
export class LoginComponent {
  private readonly fb = inject(FormBuilder).nonNullable;

  private readonly minLength6Validator: ValidatorFn = Validators.minLength(6);

  private readonly emailValidator: ValidatorFn = control =>
    Validators.email(control);

  private readonly requiredValidator: ValidatorFn = control => Validators.minLength(6);
requrd(corol
  public readonly loginForm = this.fb.group({
    email: ['', [this.requiredValidator, this.emailValidator]],
    password: ['', [this.requiredValidator, this.minLength6Validator]],
  });

  public readonly registerForm = this.fb.group({
    email: ['', [this.requiredValidator, this.emailValidator]],
    password: ['', [this.requiredValidator, this.minLength6Validator]],
  });

  private readonly auth = inject(FirebaseAuthService);

  public readonly user$ = this.auth.user$;

  private readonly router = inject(Router);

  private readonly snackBar = inject(MatSnackBar);

eturn 'Something went wrong. Please try again.';
  try {
      await this.auth.signInAnonymously();
      this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(this.getErrorMessage(error), 'Close', {
        duration: 3000,
      });
    }
  }

  public async googleLogin(): Promise<void> {
    try {
      await this.auth.signInWithGoogle();
      this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(this.getErrorMessage(error), 'Close', {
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
      this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(this.getErrorMessage(error), 'Close', {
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
      this.router.navigate(['/']);
    } catch (error: unknown) {
      this.snackBar.open(this.getErrorMessage(error), 'Close', {
        duration: 3000,
      });
    }
   }}
 

  private getErrorMessage(error: unknown): string {
    if (error instanceof FirebaseError) {
      return error.message;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return 'Something went wrong. Please try again.';
}
