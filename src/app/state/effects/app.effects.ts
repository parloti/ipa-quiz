import type {
  ISODate,
  Question,
  Quiz,
  Session,
  SessionId,
  State,
} from '@app/models';
import type { CreateEffectMetadata } from '@ngrx/effects';
import type { Observable } from 'rxjs';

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
  tap,
  withLatestFrom,
} from 'rxjs';

import {
  CloudSyncService,
  FirebaseAuthService,
  PhonemeSoundsService,
} from '../../services';
import { createQuestionsWithSounds } from '../create-questions';
import {
  questionsActions,
  questionsSelectors,
  quizzesActions,
  sessionsActions,
} from '../features';
import { rootActions, RootFacade, rootSelectors } from '../root-store';

type EffectResult = CreateEffectMetadata & Observable<unknown>;

const isDefined = <T>(value: T | undefined): value is T => value !== void 0;

const hasUnansweredQuestions = (
  session: Session,
  questions: Record<string, Question | undefined>,
): boolean => {
  for (const question of Object.values(questions)) {
    if (
      question !== void 0 &&
      question.sessionId === session.id &&
      !question.answered
    ) {
      return true;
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
): EffectResult =>
  createEffect(
    () =>
      actions$.pipe(
        ofType(ROOT_EFFECTS_INIT),
        exhaustMap(() =>
          rootFacade.state$.pipe(
            filter(isDefined),
            debounceTime(3000),
            mergeMap(async state => cloudSyncService.sync(state)),
          ),
        ),
      ),
    { dispatch: false },
  );

const createQuizSessionEffect = (
  actions$: Actions,
  phonemeSoundsService: PhonemeSoundsService,
): EffectResult =>
  createEffect(() =>
    actions$.pipe(
      ofType(quizzesActions.createQuizSession),
      mergeMap(async ({ quiz }) =>
        createSessionPayload(quiz, phonemeSoundsService),
      ),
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

const createGoBackEffect = (actions$: Actions, router: Router): EffectResult =>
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
): EffectResult =>
  createEffect(() =>
    actions$.pipe(
      ofType(sessionsActions.goToNewSession),
      withLatestFrom(
        store$.select(rootSelectors.selectCurrentQuiz).pipe(filter(isDefined)),
      ),
      mergeMap(async ([, quiz]) =>
        createSessionPayload(quiz, phonemeSoundsService),
      ),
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
): EffectResult =>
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

const createOpenQuizEffect = (
  actions$: Actions,
  router: Router,
): EffectResult =>
  createEffect(
    () =>
      actions$.pipe(
        ofType(quizzesActions.openQuiz),
        concatMap(async ({ quizId }) =>
          router.navigate([`/quiz-home/${quizId}`]),
        ),
      ),
    { dispatch: false },
  );

const createPracticeOpenedEffect = (
  actions$: Actions,
  store$: Store,
): EffectResult =>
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

@Injectable({
  providedIn: 'root',
})
export class AppEffects {
  private readonly actions$ = inject(Actions) as Actions;

  private readonly cloudSyncService = inject(CloudSyncService);

  private readonly rootFacade = inject(RootFacade);

  public readonly cloudSync$ = createCloudSyncEffect(
    this.actions$,
    this.rootFacade,
    this.cloudSyncService,
  );

  private readonly phonemeSoundsService = inject(PhonemeSoundsService);

  public readonly createQuizSession$ = createQuizSessionEffect(
    this.actions$,
    this.phonemeSoundsService,
  );

  private readonly router = inject(Router);

  public readonly goBack$ = createGoBackEffect(this.actions$, this.router);

  private readonly store$ = inject<Store<State>>(Store);

  public readonly goToNewSession$ = createGoToNewSessionEffect(
    this.actions$,
    this.store$,
    this.phonemeSoundsService,
  );

  private readonly firebaseAuth = inject(FirebaseAuthService);

  public readonly loadState$ = createLoadStateEffect(
    this.actions$,
    this.firebaseAuth,
  );

  public readonly openQuiz$ = createOpenQuizEffect(this.actions$, this.router);

  public readonly practiceOpened$ = createPracticeOpenedEffect(
    this.actions$,
    this.store$,
  );
}
