import type { QuizId, Session, SessionId } from '@app/models';
import type { Dictionary } from '@ngrx/entity';
import type { Store } from '@ngrx/store';
import type { Observable } from 'rxjs';

import { inject, Injectable as injectable } from '@angular/core';
import { Store as storeToken } from '@ngrx/store';

import { sessionsActions } from './sessions.actions';
import { sessionsSelectors } from './sessions.selectors';

/**
 * Facade for the sessions feature state.
 * Provides a simplified interface for accessing and manipulating sessions.
 */
@injectable({
  providedIn: 'root',
})
export class SessionsFacade {
  private readonly store$ = inject<Store>(storeToken);

  public readonly entities$: Observable<Dictionary<Session>> =
    this.store$.select(sessionsSelectors.selectSessionsEntities);

  public readonly sessions$: Observable<Session[]> = this.store$.select(
    sessionsSelectors.selectAllSessions,
  );

  public addSession(session: Session): void {
    this.store$.dispatch(sessionsActions.addSession({ session }));
  }

  public getById(sessionId: SessionId): Observable<Session | undefined> {
    return this.store$.select(sessionsSelectors.selectSessionById(sessionId));
  }

  public getByQuizId(quizId: QuizId): Observable<Session[]> {
    return this.store$.select(sessionsSelectors.selectSessionsByQuizId(quizId));
  }

  public goToNewSession(): void {
    this.store$.dispatch(sessionsActions.goToNewSession());
  }
}
