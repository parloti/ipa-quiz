import type { ISODate, Question, Quiz, Session, SessionId } from '@app/models';
import type { Dictionary } from '@ngrx/entity';
import type { Store } from '@ngrx/store';

import { Injectable as injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  Actions,
  createEffect,
  ofType,
  ROOT_EFFECTS_INIT,
} from '@ngrx/effects';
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

import {
  CloudSyncService,
  FirebaseAuthService,
  PhonemeSoundsService,
} from '@app/root/services';
import { createQuestionsWithSounds } from '../create-questions';
import { questionsActions, questionsSelectors } from '../features/questions';
import { quizzesActions } from '../features/quizzes';
import { sessionsActions } from '../features/sessions';
import { rootActions, RootFacade, rootSelectors } from '../root-store';

const isDefined = <T>(value: T | undefined): value is T => value !== void 0;

const hasUnansweredQuestions = (
  session: Session,
  questions: Dictionary<Question>,
): boolean => {
  for (const question of Object.values(questions)) {
    if (question !== void 0 && question.sessionId === session.id) {
      if (!question.answered) {
        return true;
      }
    }
  }

  return false;
};

const createSessionPayload = async (
  quiz: Quiz,
  phonemeSoundsService: PhonemeSoundsService,
): Promise<{
  creationDate: ISODate;
  questions: Question[];
  quizId: Quiz['id'];
  sessionId: SessionId;
}> => {
  const date = new Date();
  const sessionId = `session-${crypto.randomUUID()}` as SessionId;
  const creationDate = date.toISOString() as ISODate;
  const questions = await createQuestionsWithSounds(
    sessionId,
    phonemeSoundsService,
  );

  return {
    creationDate,
    questions,
    quizId: quiz.id,
    sessionId,
  };
};

const createCloudSyncEffect = (
  actions$: Actions,
  rootFacade: RootFacade,
  cloudSyncService: CloudSyncService,
) =>
  createEffect(
    () =>
      actions$.pipe(
        ofType(ROOT_EFFECTS_INIT),
        exhaustMap(() =>
          rootFacade.state$.pipe(
            rxFilter(isDefined),
            debounceTime(3000),
            mergeMap(state => cloudSyncService.sync(state)),
          ),
        ),
      ),
    { dispatch: false },
  );

const createQuizSessionEffect = (
  actions$: Actions,
  phonemeSoundsService: PhonemeSoundsService,
) =>
  createEffect(() =>
    actions$.pipe(
      ofType(quizzesActions.createQuizSession),
      mergeMap(({ quiz }) => createSessionPayload(quiz, phonemeSoundsService)),
      mergeMap(({ creationDate, questions, quizId, sessionId }) => [
        sessionsActions.addSession({
          session: {
            creationDate,
            currentQuestionIndex: 0,
            id: sessionId,
            quizId,
          },
        }),
        questionsActions.addMany({ questions }),
        quizzesActions.openSession({ quizId, sessionId }),
      ]),
    ),
  );

const createGoBackEffect = (actions$: Actions, router: Router) =>
  createEffect(
    () =>
      actions$.pipe(
        ofType(rootActions.goBack),
        tap(() => void router.navigate(['/'])),
      ),
    { dispatch: false },
  );

const createGoToNewSessionEffect = (
  actions$: Actions,
  store$: Store,
  phonemeSoundsService: PhonemeSoundsService,
) =>
  createEffect(() =>
    actions$.pipe(
      ofType(sessionsActions.goToNewSession),
      withLatestFrom(
        store$.select(rootSelectors.selectCurrentQuiz).pipe(filter(isDefined)),
      ),
      mergeMap(([, quiz]) => createSessionPayload(quiz, phonemeSoundsService)),
      mergeMap(({ creationDate, questions, quizId, sessionId }) => [
        sessionsActions.addSession({
          session: {
            creationDate,
            currentQuestionIndex: 0,
            id: sessionId,
            quizId,
          },
        }),
        questionsActions.addMany({ questions }),
        quizzesActions.openSession({ quizId, sessionId }),
      ]),
    ),
  );

const createLoadStateEffect = (
  actions$: Actions,
  firebaseAuth: FirebaseAuthService,
) =>
  createEffect(
    () =>
      actions$.pipe(
        ofType(ROOT_EFFECTS_INIT),
        tap(() => {
          try {
            firebaseAuth.init();
          } catch {
            // ignore initialization errors
          }
        }),
      ),
    { dispatch: false },
  );

const createOpenQuizEffect = (actions$: Actions, router: Router) =>
  createEffect(
    () =>
      actions$.pipe(
        ofType(quizzesActions.openQuiz),
        concatMap(({ quizId }) => router.navigate([`/quiz-home/${quizId}`])),
      ),
    { dispatch: false },
  );

const createPracticeOpenedEffect = (actions$: Actions, store$: Store) =>
  createEffect(() =>
    actions$.pipe(
      ofType(quizzesActions.practiceOpened),
      withLatestFrom(
        combineLatest({
          currentSession: store$.select(rootSelectors.selectCurrentSession),
          notFinished: store$.select(rootSelectors.selectCurrentQuiz).pipe(
            filter(isDefined),
            withLatestFrom(
              store$.select(rootSelectors.selectCurrentQuizSessions),
              store$.select(questionsSelectors.selectQuestionsEntities),
            ),
            map(([, sessions, questions]) =>
              sessions.find(session =>
                hasUnansweredQuestions(session, questions),
              ),
            ),
          ),
        }),
      ),
      filter(
        ([, { currentSession, notFinished }]) =>
          currentSession === void 0 || notFinished !== void 0,
      ),
      map(([, { notFinished }]) =>
        notFinished === void 0
          ? sessionsActions.goToNewSession()
          : quizzesActions.openSession({
              quizId: notFinished.quizId,
              sessionId: notFinished.id,
            }),
      ),
    ),
  );

@injectable({
  providedIn: 'root',
})
export class AppEffects {
  public readonly cloudSync$ = createCloudSyncEffect(
    this.actions$,
    this.rootFacade,
    this.cloudSyncService,
  );
  public readonly createQuizSession$ = createQuizSessionEffect(
    this.actions$,
    this.phonemeSoundsService,
  );
  public readonly goBack$ = createGoBackEffect(this.actions$, this.router);
  public readonly goToNewSession$ = createGoToNewSessionEffect(
    this.actions$,
    this.store$,
    this.phonemeSoundsService,
  );
  public readonly loadState$ = createLoadStateEffect(
    this.actions$,
    this.firebaseAuth,
  );
  public readonly openQuiz$ = createOpenQuizEffect(this.actions$, this.router);
  public readonly practiceOpened$ = createPracticeOpenedEffect(
    this.actions$,
    this.store$,
  );

  public constructor(
    private readonly actions$: Actions,
    private readonly cloudSyncService: CloudSyncService,
    private readonly rootFacade: RootFacade,
    private readonly phonemeSoundsService: PhonemeSoundsService,
    private readonly router: Router,
    private readonly store$: Store,
    private readonly firebaseAuth: FirebaseAuthService,
  ) {}
}
