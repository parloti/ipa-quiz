import type { Quiz, QuizId, SessionId, VowelId } from '@app/models';
import type { Dictionary } from '@ngrx/entity';
import type { Store } from '@ngrx/store';
import type { Observable } from 'rxjs';

import { inject, Injectable as injectable } from '@angular/core';
import { Store as storeToken } from '@ngrx/store';

import { rootSelectors } from '../../root-store';
import { quizzesActions } from './quizzes.actions';
import { quizzesSelectors } from './quizzes.selectors';

/**
 * Facade for the quizzes feature state.
 * Provides a simplified interface for accessing and manipulating quizzes.
 */
@injectable({
  providedIn: 'root',
})
export class QuizzesFacade {
  private readonly store$ = inject<Store>(storeToken);

  public readonly currentQuestionIndex$: Observable<number | undefined> =
    this.store$.select(rootSelectors.selectCurrentQuestionIndex);

  public readonly currentQuizVowelIds$: Observable<undefined | VowelId[]> =
    this.store$.select(rootSelectors.selectCurrentQuizVowelIds);

  public readonly entities$: Observable<Dictionary<Quiz>> = this.store$.select(
    quizzesSelectors.selectQuizzesEntities,
  );

  public readonly quizzes$: Observable<Quiz[]> = this.store$.select(
    quizzesSelectors.selectAllQuizzes,
  );

  public addQuiz(quiz: Quiz): void {
    this.store$.dispatch(quizzesActions.addQuiz({ quiz }));
  }

  public createSession(quiz: Quiz): void {
    this.store$.dispatch(quizzesActions.createQuizSession({ quiz }));
  }

  public getById(quizId: QuizId): Observable<Quiz | undefined> {
    return this.store$.select(quizzesSelectors.selectQuizById(quizId));
  }

  public getVowelIds(
    quizId: QuizId | undefined,
  ): Observable<undefined | VowelId[]> {
    return this.store$.select(quizzesSelectors.selectQuizVowelIds(quizId));
  }

  public openQuiz(quizId: QuizId): void {
    this.store$.dispatch(quizzesActions.openQuiz({ quizId }));
  }

  public openSession(quizId: QuizId, sessionId: SessionId): void {
    this.store$.dispatch(quizzesActions.openSession({ quizId, sessionId }));
  }

  public practiceOpened(quizId: QuizId): void {
    this.store$.dispatch(quizzesActions.practiceOpened({ quizId }));
  }
}
