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
    const router = inject(Router);
    const quizzesStore = inject(QuizzesStore);

    return {
      goBack(): void {
        void router.navigate(['/']);
      },

      restoreState(restoring: State): void {
        quizzesStore.initialize();
        if (restoring.currentQuizId !== void 0) {
          quizzesStore.setCurrentQuizId(restoring.currentQuizId);
        }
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
