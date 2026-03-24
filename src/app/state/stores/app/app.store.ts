import type { QuizId, State } from '@app/models';

import { inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';

import { QuestionsStore } from '../questions';
import { QuizzesStore } from '../quizzes';
import { SessionsStore } from '../sessions';
import { createComputedState } from './app.store.computed';

interface AppStoreState {
  version: number;
}

const collectEntities = <T>(entities: Record<string, T | undefined>): T[] =>
  Object.values(entities).filter((entity): entity is T => entity !== void 0);

const initialState: AppStoreState = {
  version: 1,
};

export const AppStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(() =>
    createComputedState({
      questionsStore: inject(QuestionsStore),
      quizzesStore: inject(QuizzesStore),
      sessionsStore: inject(SessionsStore),
      version: initialState.version,
    }),
  ),
  withMethods(() => {
    const questionsStore = inject(QuestionsStore);
    const router = inject(Router);
    const quizzesStore = inject(QuizzesStore);
    const sessionsStore = inject(SessionsStore);

    return {
      clearProtectedState(): void {
        questionsStore.replaceQuestions([]);
        sessionsStore.replaceSessions([]);
        quizzesStore.initialize();
        quizzesStore.setCurrentQuizId(void 0);
      },

      goBack(): void {
        void router.navigate(['/']);
      },

      restoreState(restoring: State): void {
        questionsStore.replaceQuestions(collectEntities(restoring.questions));
        quizzesStore.replaceQuizzes(collectEntities(restoring.quizzes));
        sessionsStore.replaceSessions(collectEntities(restoring.sessions));
        quizzesStore.setCurrentQuizId(restoring.currentQuizId);
      },

      setCurrentQuizId(quizId: QuizId | undefined): void {
        quizzesStore.setCurrentQuizId(quizId);
      },
    };
  }),
  withHooks({
    onInit() {
      inject(QuizzesStore).initialize();
    },
  }),
);
