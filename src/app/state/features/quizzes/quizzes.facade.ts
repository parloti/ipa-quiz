import type { Dictionary } from '@ngrx/entity';
import type { Observable } from 'rxjs';

import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import type { Quiz, QuizId } from '../../../models/quiz';
import type { SessionId } from '../../../models/session';
import type { VowelId } from '../../../models/vowel';

import { rootSelectors } from '../../root-store/root.selectors';
import { quizzesActions } from './quizzes.actions';
import { quizzesSelectors } from './quizzes.selectors';

/**
 * Facade for the quizzes feature state.
 * Provides a simplified interface for accessing and manipulating quizzes.
 */
@Injectable({
  providedIn: 'root',
})
export class QuizzesFacade {
  private readonly store$ = inject(Store);

  /**
   * The current question index for the active session.
   */
  public readonly currentQuestionIndex$: Observable<number | undefined> =
    this.store$.select(rootSelectors.selectCurrentQuestionIndex);

  /**
   * The vowel IDs for the current quiz (derived from router state).
   */
  public readonly currentQuizVowelIds$: Observable<undefined | VowelId[]> =
    this.store$.select(rootSelectors.selectCurrentQuizVowelIds);

  /**
   * All quizzes entities.
   */
  public readonly entities$: Observable<Dictionary<Quiz>> = this.store$.select(
    quizzesSelectors.selectQuizzesEntities,
  );

  /**
   * All quizzes as an array.
   */
  public readonly quizzes$: Observable<Quiz[]> = this.store$.select(
    quizzesSelectors.selectAllQuizzes,
  );

  /**
   * Add a new quiz.
   * @param quiz The quiz to add.
   * @example
   * ```typescript
   * ```
   */
  public addQuiz(quiz: Quiz): void {
    this.store$.dispatch(quizzesActions.addQuiz({ quiz }));
  }

  /**
   * Create a new session for a quiz.
   * @param quiz The quiz to create a session for.
   * @example
   * ```typescript
   * ```
   */
  public createSession(quiz: Quiz): void {
    this.store$.dispatch(quizzesActions.createQuizSession({ quiz }));
  }

  /**
   * Get a quiz by its ID.
   * @param quizId The quiz ID.
   * @returns An observable of the quiz.
   * @example
   * ```typescript
   * ```
   */
  public getById(quizId: QuizId): Observable<Quiz | undefined> {
    return this.store$.select(quizzesSelectors.selectQuizById(quizId));
  }

  /**
   * Get the vowel IDs for a quiz by its ID.
   * @param quizId The quiz ID.
   * @returns An observable of the quiz's vowel IDs array.
   * @example
   * ```typescript
   * ```
   */
  public getVowelIds(
    quizId: QuizId | undefined,
  ): Observable<undefined | VowelId[]> {
    return this.store$.select(quizzesSelectors.selectQuizVowelIds(quizId));
  }

  /**
   * Open a quiz.
   * @param quizId The quiz ID to open.
   * @example
   * ```typescript
   * ```
   */
  public openQuiz(quizId: QuizId): void {
    this.store$.dispatch(quizzesActions.openQuiz({ quizId }));
  }

  /**
   * Open a session within a quiz.
   * @param quizId The quiz ID.
   * @param sessionId The session ID to open.
   * @example
   * ```typescript
   * ```
   */
  public openSession(quizId: QuizId, sessionId: SessionId): void {
    this.store$.dispatch(quizzesActions.openSession({ quizId, sessionId }));
  }

  /**
   * Signal that practice mode was opened.
   * @param quizId The quiz ID.
   * @example
   * ```typescript
   * ```
   */
  public practiceOpened(quizId: QuizId): void {
    this.store$.dispatch(quizzesActions.practiceOpened({ quizId }));
  }
}
