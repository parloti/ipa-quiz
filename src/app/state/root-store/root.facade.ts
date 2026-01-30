import type { Observable } from 'rxjs';

import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { defer } from 'rxjs';

import type { Question } from '../../models/question';
import type { Quiz, QuizId } from '../../models/quiz';
import type { Session } from '../../models/session';
import type { State } from '../../models/state';

import { rootActions } from './root.actions';
import { rootSelectors } from './root.selectors';

/**
 * Facade for the root state.
 * Provides access to cross-cutting state and computed selectors.
 */
@Injectable({
  providedIn: 'root',
})
export class RootFacade {
  private readonly store$ = inject(Store);

  /**
   * The current question.
   */
  public readonly currentQuestion$: Observable<Question | undefined> = defer(
    () => this.store$.select(rootSelectors.selectCurrentQuestion),
  );

  /**
   * The current question index.
   */
  public readonly currentQuestionIndex$: Observable<number | undefined> = defer(
    () => this.store$.select(rootSelectors.selectCurrentQuestionIndex),
  );

  /**
   * The current quiz.
   */
  public readonly currentQuiz$: Observable<Quiz | undefined> = defer(() =>
    this.store$.select(rootSelectors.selectCurrentQuiz),
  );

  /**
   * The current quiz ID.
   */
  public readonly currentQuizId$: Observable<QuizId | undefined> = defer(() =>
    this.store$.select(rootSelectors.selectCurrentQuizId),
  );

  /**
   * Sessions for the current quiz.
   */
  public readonly currentQuizSessions$: Observable<Session[]> = defer(() =>
    this.store$.select(rootSelectors.selectCurrentQuizSessions),
  );

  /**
   * The current session.
   */
  public readonly currentSession$: Observable<Session | undefined> = defer(() =>
    this.store$.select(rootSelectors.selectCurrentSession),
  );

  /**
   * The full application state.
   */
  public readonly state$: Observable<State> = defer(() =>
    this.store$.select(rootSelectors.selectAppState),
  );

  /**
   * Go back.
   * @example
   * ```typescript
   * ```
   */
  public goBack(): void {
    this.store$.dispatch(rootActions.goBack());
  }

  /**
   * Restore the state from storage.
   * @param restoring The state to restore.
   * @example
   * ```typescript
   * ```
   */
  public restoreState(restoring: State): void {
    this.store$.dispatch(rootActions.restoreState({ restoring }));
  }

  /**
   * Set the current quiz ID.
   * @param quizId The quiz ID to set as current.
   * @example
   * ```typescript
   * ```
   */
  public setCurrentQuizId(quizId: QuizId | undefined): void {
    this.store$.dispatch(rootActions.setCurrentQuizId({ quizId }));
  }
}
