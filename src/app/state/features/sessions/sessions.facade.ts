import type { Dictionary } from '@ngrx/entity';
import type { Observable } from 'rxjs';

import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import type { QuizId } from '../../../models/quiz';
import type { Session, SessionId } from '../../../models/session';

import { sessionsActions } from './sessions.actions';
import { sessionsSelectors } from './sessions.selectors';

/**
 * Facade for the sessions feature state.
 * Provides a simplified interface for accessing and manipulating sessions.
 */
@Injectable({
  providedIn: 'root',
})
export class SessionsFacade {
  private readonly store$ = inject(Store);

  /**
   * All sessions entities.
   */
  public readonly entities$: Observable<Dictionary<Session>> =
    this.store$.select(sessionsSelectors.selectSessionsEntities);

  /**
   * All sessions as an array.
   */
  public readonly sessions$: Observable<Session[]> = this.store$.select(
    sessionsSelectors.selectAllSessions,
  );

  /**
   * Add a new session.
   * @param session The session to add.
   * @example
   * ```typescript
   * ```
   */
  public addSession(session: Session): void {
    this.store$.dispatch(sessionsActions.addSession({ session }));
  }

  /**
   * Get a session by its ID.
   * @param sessionId The session ID.
   * @returns An observable of the session.
   * @example
   * ```typescript
   * ```
   */
  public getById(sessionId: SessionId): Observable<Session | undefined> {
    return this.store$.select(sessionsSelectors.selectSessionById(sessionId));
  }

  /**
   * Get sessions by quiz ID.
   * @param quizId The quiz ID.
   * @returns An observable of the sessions for the quiz.
   * @example
   * ```typescript
   * ```
   */
  public getByQuizId(quizId: QuizId): Observable<Session[]> {
    return this.store$.select(sessionsSelectors.selectSessionsByQuizId(quizId));
  }

  /**
   * Go to a new session.
   * @example
   * ```typescript
   * ```
   */
  public goToNewSession(): void {
    this.store$.dispatch(sessionsActions.goToNewSession());
  }
}
