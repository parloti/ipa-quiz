import type { QuizId, Session, SessionId } from '@app/models';

import { computed } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
} from '@ngrx/signals';
import {
  addEntity,
  setAllEntities,
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';

type SessionStoreLike = Parameters<typeof patchState>[0] & {
  entityMap: () => Record<SessionId, Session>;
};

const createSessionQueries = (
  entities: () => Session[],
  entityMap: () => Record<SessionId, Session>,
): {
  getById: (sessionId: SessionId) => Session | undefined;
  getByQuizId: (quizId: QuizId) => Session[];
} => ({
  getById(sessionId: SessionId): Session | undefined {
    return entityMap()[sessionId];
  },
  getByQuizId(quizId: QuizId): Session[] {
    return entities().filter(session => session.quizId === quizId);
  },
});

const createSessionMutations = (
  store: SessionStoreLike,
): {
  addSession: (session: Session) => void;
  nextQuestion: (sessionId: SessionId, questionsLength: number) => void;
  previousQuestion: (sessionId: SessionId) => void;
  replaceSessions: (sessions: Session[]) => void;
  updateQuestionIndex: (sessionId: SessionId, index: number) => void;
} => {
  const updateSession = (
    sessionId: SessionId,
    changes: Partial<Session>,
  ): void => {
    patchState(store, updateEntity({ changes, id: sessionId }));
  };

  return {
    addSession(session: Session): void {
      patchState(store, addEntity(session));
    },
    nextQuestion(sessionId: SessionId, questionsLength: number): void {
      const session = store.entityMap()[sessionId];
      if (
        session !== void 0 &&
        session.currentQuestionIndex < questionsLength - 1
      ) {
        updateSession(sessionId, {
          currentQuestionIndex: session.currentQuestionIndex + 1,
        });
      }
    },
    previousQuestion(sessionId: SessionId): void {
      const session = store.entityMap()[sessionId];
      if (session !== void 0 && session.currentQuestionIndex > 0) {
        updateSession(sessionId, {
          currentQuestionIndex: session.currentQuestionIndex - 1,
        });
      }
    },
    replaceSessions(sessions: Session[]): void {
      patchState(store, setAllEntities(sessions));
    },
    updateQuestionIndex(sessionId: SessionId, index: number): void {
      updateSession(sessionId, { currentQuestionIndex: index });
    },
  };
};

/**
 * Signal store for managing sessions.
 */
export const SessionsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Session>(),
  withComputed(({ entities }) => ({
    /**
     * All sessions sorted by creation date.
     */
    sortedSessions: computed(() =>
      [...entities()].toSorted((first, second) =>
        first.creationDate.localeCompare(second.creationDate),
      ),
    ),
  })),
  withMethods(store => ({
    ...createSessionMutations(store),
    ...createSessionQueries(store.entities, store.entityMap),
  })),
);
