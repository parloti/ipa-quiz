import type { Signal } from '@angular/core';
import type { Question, QuizId, VowelId } from '@app/models';
import type { User } from 'firebase/auth';

import {
  Component,
  computed,
  inject,
  Input as input,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { QuizService } from '@app/root';
import { provideIcons } from '@ng-icons/core';
import { lucideChartSpline } from '@ng-icons/lucide';

import { FirebaseAuthService } from '../services';
import { quizHomeImports } from './quiz-home.imports';

interface AnsweredQuestionSummary {
  answeredDate: Question['answeredDate'];
  chosen: Question['options'][keyof Question['options']];
  correct: Question['vowel'];
  type: Question['type'];
}

interface ConfusionDatum {
  count: number;
  from: VowelId;
  to: VowelId;
}

const buildCorrectCounts = (
  questions: AnsweredQuestionSummary[],
): Map<VowelId, { correct: number; total: number }> => {
  const correctCounts = new Map<VowelId, { correct: number; total: number }>();

  for (const question of questions) {
    const vowelId = question.correct.id;
    const current = correctCounts.get(vowelId) ?? { correct: 0, total: 0 };
    current.total += 1;
    if (question.correct.id === question.chosen.vowelId) {
      current.correct += 1;
    }
    correctCounts.set(vowelId, current);
  }

  return correctCounts;
};

const buildHeatmap = (
  correctCounts: Map<VowelId, { correct: number; total: number }>,
): Record<VowelId, number> => {
  const heatmap = {} as Record<VowelId, number>;
  for (const [vowelId, data] of correctCounts.entries()) {
    heatmap[vowelId] = data.correct / data.total;
  }

  return heatmap;
};

@Component({
  imports: quizHomeImports,
  selector: 'app-quiz-home',
  styleUrls: ['./quiz-home.component.scss'],
  templateUrl: './quiz-home.component.html',
  viewProviders: [provideIcons({ lucideChartSpline })],
})
export class QuizHomeComponent {
  private readonly quizService = inject(QuizService);

  public readonly allAnsweredQuestions: Signal<AnsweredQuestionSummary[]> =
    this.quizService.allAnsweredQuestions;

  public readonly isSyncPromptVisible = signal(false);

  public readonly movingAverages = this.quizService.movingAverages;

  public readonly statsBySession = this.quizService.statsBySession;

  public readonly totalStats = this.quizService.totalStats;

  @input()
  public get id(): QuizId | undefined {
    return this.quizIdValue;
  }

  public set id(quizId: QuizId | undefined) {
    this.quizIdValue = quizId;
  }

  protected readonly confusionData = computed(
    this.computeConfusionData.bind(this),
  );

  protected readonly heatmapData = computed(this.computeHeatmapData.bind(this));

  private readonly auth = inject(FirebaseAuthService);

  private readonly authStateReady = toSignal(this.auth.authStateReady$, {
    initialValue: false,
  });

  private quizIdValue: QuizId | undefined;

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

  public practice(): void {
    const quizId = this.quizIdValue;
    if (quizId === void 0) {
      return;
    }

    this.quizService.practiceOpened(quizId);
    void this.router.navigate([`quiz/${quizId}`]);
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

  private computeConfusionData(): ConfusionDatum[] | undefined {
    const questions = this.allAnsweredQuestions();
    const confusions = new Map<string, number>();

    for (const question of questions) {
      if (question.correct.id !== question.chosen.vowelId) {
        const key = `${question.correct.id}|${question.chosen.vowelId}`;
        const current = confusions.get(key) ?? 0;
        confusions.set(key, current + 1);
      }
    }

    return [...confusions.entries()].map(([key, count]) => {
      const [from, to] = key.split('|') as [VowelId, VowelId];
      return { count, from, to };
    });
  }

  private computeHeatmapData(): Record<VowelId, number> | undefined {
    const questions = this.allAnsweredQuestions();
    const correctCounts = buildCorrectCounts(questions);

    return buildHeatmap(correctCounts);
  }
}
