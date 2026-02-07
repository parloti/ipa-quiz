import type { Question, Quiz, QuizId, Session, State } from '@app/models';
import type { Store } from '@ngrx/store';
import type { Observable } from 'rxjs';

import { inject, Injectable as injectable } from '@angular/core';
import { Store as storeToken } from '@ngrx/store';

import { rootActions } from './root.actions';
import { rootSelectors } from './root.selectors';

/**
 * Facade for the root state.
 * Provides access to cross-cutting state and computed selectors.
 */
@injectable({
  providedIn: 'root',
})
export class RootFacade {
  private readonly store$ = inject<Store<State>>(storeToken);

  public readonly currentQuestion$: Observable<Question | undefined> =
    this.store$.select(rootSelectors.selectCurrentQuestion);

  public readonly currentQuestionIndex$: Observable<number | undefined> =
    this.store$.select(rootSelectors.selectCurrentQuestionIndex);

  public readonly currentQuiz$: Observable<Quiz | undefined> =
    this.store$.select(rootSelectors.selectCurrentQuiz);

  public readonly currentQuizId$: Observable<QuizId | undefined> =
    this.store$.select(rootSelectors.selectCurrentQuizId);

  public readonly currentQuizSessions$: Observable<Session[]> =
    this.store$.select(rootSelectors.selectCurrentQuizSessions);

  public readonly currentSession$: Observable<Session | undefined> =
    this.store$.select(rootSelectors.selectCurrentSession);

  public readonly state$: Observable<State> = this.store$.select(
    rootSelectors.selectAppState,
  );

  public goBack(): void {
    this.store$.dispatch(rootActions.goBack());
  }

  public restoreState(restoring: State): void {
    this.store$.dispatch(rootActions.restoreState({ restoring }));
  }

  public setCurrentQuizId(quizId: QuizId | undefined): void {
    this.store$.dispatch(rootActions.setCurrentQuizId({ quizId }));
  }
}
