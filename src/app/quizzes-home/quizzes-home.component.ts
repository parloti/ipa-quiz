import type { Quiz } from '@app/models';
import type { User } from 'firebase/auth';

import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { QuizService } from '@app/root';

import { FirebaseAuthService } from '../services';

@Component({
  selector: 'app-quizzes-home',
  standalone: true,
  styleUrl: './quizzes-home.component.scss',
  templateUrl: './quizzes-home.component.html',
})
export class QuizzesHomeComponent {
  public readonly isSyncPromptVisible = signal(false);

  private readonly quizService = inject(QuizService);

  public readonly quizzes = this.quizService.quizzes;

  private readonly auth = inject(FirebaseAuthService);

  private readonly authStateReady = toSignal(this.auth.authStateReady$, {
    initialValue: false,
  });

  private readonly router = inject(Router);

  private readonly user = toSignal(this.auth.user$, { initialValue: void 0 });

  public currentUser(): undefined | User {
    return this.user();
  }

  public dismissSyncPrompt(): void {
    this.isSyncPromptVisible.set(false);
  }

  public hasResolvedAuthState(): boolean {
    return this.authStateReady();
  }

  public isAnonymousUser(): boolean {
    return this.currentUser()?.isAnonymous ?? false;
  }

  public isUnverifiedRegisteredUser(): boolean {
    const user = this.currentUser();

    return user !== void 0 && !user.isAnonymous && !user.emailVerified;
  }

  public openAccount(): void {
    void this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url },
    });
  }

  public openSyncPrompt(): void {
    this.isSyncPromptVisible.set(true);
  }

  public selectQuiz(quiz: Quiz): void {
    this.quizService.openQuiz(quiz.id);
  }

  public shouldShowSyncAccessPanel(): boolean {
    if (!this.hasResolvedAuthState()) {
      return false;
    }

    return (
      this.currentUser() === void 0 ||
      this.isAnonymousUser() ||
      this.isUnverifiedRegisteredUser()
    );
  }

  public syncPromptDescription(): string {
    return this.isUnverifiedRegisteredUser()
      ? 'Verify your email to restore and sync your quiz progress across sessions and devices.'
      : 'Sign in with a verified account to restore and sync your quiz progress across sessions and devices.';
  }

  public syncPromptMessage(): string {
    return this.isUnverifiedRegisteredUser()
      ? 'Verify your email from the account screen before progress sync becomes available.'
      : 'Sign in or register to sync your quiz progress across devices.';
  }
}
