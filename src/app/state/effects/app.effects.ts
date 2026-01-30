import type { Action } from '@ngrx/store';

import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  Actions,
  createEffect,
  ofType,
  ROOT_EFFECTS_INIT,
} from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  combineLatest,
  concatMap,
  debounceTime,
  exhaustMap,
  filter,
  map,
  mergeMap,
  filter as rxFilter,
  tap,
  withLatestFrom,
} from 'rxjs';

import type { ISODate } from '../../models/iso-date';
import type { Quiz } from '../../models/quiz';
import type { SessionId } from '../../models/session';

import { CloudSyncService } from '../../services/cloud-sync.service';
import { FirebaseAuthService } from '../../services/firebase-auth.service';
import { PhonemeSoundsService } from '../../services/phoneme-sounds.service';
import { createQuestionsWithSounds } from '../create-questions';
import { questionsActions } from '../features/questions';
import { quizzesActions, QuizzesFacade } from '../features/quizzes';
import { sessionsActions } from '../features/sessions';
import { rootActions, RootFacade, rootSelectors } from '../root-store';

@Injectable({
  providedIn: 'root',
})
export class AppEffects {
  private readonly actions$ = inject<Actions>(Actions);

  private readonly cloudSyncService = inject(CloudSyncService);

  private readonly rootFacade = inject(RootFacade);

  /**
   * Debounced cloud sync: batches rapid changes and sends only diffs.
   */
  cloudSync$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ROOT_EFFECTS_INIT),
        // Wait for the local state stream to emit the current state
        exhaustMap(() =>
          this.rootFacade.state$.pipe(
            rxFilter(state => state !== undefined),
            // Debounce to avoid sending too frequently (3s)
            debounceTime(3000),
            // call cloud sync but don't dispatch actions
            mergeMap(async state => this.cloudSyncService.sync(state)),
          ),
        ),
      ),
    { dispatch: false },
  );

  private readonly phonemeSoundsService = inject(PhonemeSoundsService);

  createQuizSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(quizzesActions.createQuizSession),
      mergeMap(async ({ quiz }) => {
        const date = new Date();
        const sessionId = `session-${crypto.randomUUID()}` as SessionId;
        const creationDate = date.toISOString() as ISODate;
        return createQuestionsWithSounds(
          sessionId,
          this.phonemeSoundsService,
        ).then(questions => ({
          creationDate,
          questions,
          quizId: quiz.id,
          sessionId,
        }));
      }),
      mergeMap(({ creationDate, questions, quizId, sessionId }) => [
        sessionsActions.addSession({
          session: {
            creationDate,
            currentQuestionIndex: 0,
            id: sessionId,
            quizId,
          },
        }),
        questionsActions.addMany({
          questions,
        }),
        quizzesActions.openSession({
          quizId,
          sessionId,
        }),
      ]),
    ),
  );

  private readonly router = inject(Router);

  goBack$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(rootActions.goBack),
        tap(() => void this.router.navigate(['/'])),
      ),
    { dispatch: false },
  );

  private readonly store$ = inject(Store);

  goToNewSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(sessionsActions.goToNewSession),
      withLatestFrom(
        this.store$
          .select(rootSelectors.selectCurrentQuiz)
          .pipe(filter((quiz): quiz is Quiz => quiz !== undefined)),
      ),
      mergeMap(async ([, quiz]) => {
        const date = new Date();
        const sessionId = `session-${crypto.randomUUID()}` as SessionId;
        const creationDate = date.toISOString() as ISODate;
        return createQuestionsWithSounds(
          sessionId,
          this.phonemeSoundsService,
        ).then(questions => ({
          creationDate,
          questions,
          quizId: quiz.id,
          sessionId,
        }));
      }),
      mergeMap(({ creationDate, questions, quizId, sessionId }) => [
        sessionsActions.addSession({
          session: {
            creationDate,
            currentQuestionIndex: 0,
            id: sessionId,
            quizId,
          },
        }),
        questionsActions.addMany({
          questions,
        }),
        quizzesActions.openSession({
          quizId,
          sessionId,
        }),
      ]),
    ),
  );

  loadState$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ROOT_EFFECTS_INIT),
        tap(() => {
          try {
            /*
             * Initialize Firebase auth. Do NOT auto-sign-in anonymously here;
             * allow the user to choose anonymous sign-in from the login UI.
             */
            this.firebaseAuth.init();
          } catch (_e) {
            // ignore initialization errors
          }
        }),
      ),
    { dispatch: false },
  );

  openQuiz$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(quizzesActions.openQuiz),
        concatMap(async ({ quizId }) =>
          this.router.navigate([`/quiz-home/${quizId}`]),
        ),
      ),
    { dispatch: false },
  );

  practiceOpened$ = createEffect(() =>
    this.actions$.pipe(
      ofType(quizzesActions.practiceOpened),
      withLatestFrom(
        combineLatest({
          currentSession: this.store$.select(
            rootSelectors.selectCurrentSession,
          ),
          notFinished: this.store$.select(rootSelectors.selectCurrentQuiz).pipe(
            filter((quiz): quiz is Quiz => quiz !== undefined),
            withLatestFrom(
              this.store$.select(rootSelectors.selectCurrentQuizSessions),
              this.store$.select(
                (state: any) => state.questions?.entities ?? {},
              ),
            ),
            map(([_quiz, sessions, questions]) =>
              sessions.find(session => {
                const sessionQuestions = Object.values(questions).filter(
                  (question: any) => question.sessionId === session.id,
                );
                return sessionQuestions.some(
                  (question: any) => !question.answered,
                );
              }),
            ),
          ),
        }),
      ),
      filter(
        ([, { currentSession, notFinished }]) =>
          currentSession === undefined || notFinished !== undefined,
      ),
      map(([, { notFinished }]) =>
        notFinished === undefined
          ? sessionsActions.goToNewSession()
          : quizzesActions.openSession({
              quizId: notFinished.quizId,
              sessionId: notFinished.id,
            }),
      ),
    ),
  );

  private readonly firebaseAuth = inject(FirebaseAuthService);

  private readonly quizzesFacade = inject(QuizzesFacade);
}
