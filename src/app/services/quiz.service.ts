import type { Observable } from 'rxjs';

import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { filter, map, take, withLatestFrom } from 'rxjs';

import type { IMovingAverage } from '../models/imoving-average';
import type { ISODate } from '../models/iso-date';
import type { IStatistics } from '../models/istatistics';
import type { Option } from '../models/option';
import type { Question } from '../models/question';
import type { QuestionElement } from '../models/question-element';
import type { Quiz, QuizId } from '../models/quiz';
import type { Session } from '../models/session';
import type { State } from '../models/state';
import type { VowelEntity, VowelId } from '../models/vowel';

import {
  questionsActions,
  quizzesActions,
  quizzesSelectors,
  rootActions,
  rootSelectors,
  sessionsActions,
} from '../state';

@Injectable({
  providedIn: 'root',
})
export class QuizService {
  public get allAnsweredQuestions$(): Observable<
    {
      answeredDate: ISODate;
      chosen: Option;
      correct: VowelEntity;
      type: QuestionElement;
    }[]
  > {
    return this._allAnsweredQuestions$;
  }

  public get answered$(): Observable<boolean | undefined> {
    return this._answered$;
  }

  public get currentQuestionIndex$(): Observable<number | undefined> {
    return this._currentQuestionIndex$;
  }

  public get currentSession$(): Observable<Session | undefined> {
    return this._currentSession$;
  }

  public get finished$(): Observable<boolean | undefined> {
    return this._finished$;
  }

  public get movingAverages$(): Observable<IMovingAverage[] | undefined> {
    return this._movingAverages$;
  }

  public get openedQuiz$(): Observable<Quiz | undefined> {
    return this._openedQuiz$;
  }

  public get question$(): Observable<Question | undefined> {
    return this._question$;
  }

  public get questions$(): Observable<Question[] | undefined> {
    return this._questions$;
  }

  public get questionsLength$(): Observable<number | undefined> {
    return this._questionsLength$;
  }

  public get quizzes$(): Observable<Quiz[]> {
    return this._quizzes$;
  }

  public get selectedAnswer$(): Observable<undefined | VowelId> {
    return this._selectedAnswer$;
  }

  public get state$(): Observable<State | undefined> {
    return this._state$;
  }

  public get statsBySession$(): Observable<IStatistics[] | undefined> {
    return this._statsBySession$;
  }

  public get totalStats$(): Observable<IStatistics | undefined> {
    return this._totalStats$;
  }

  private readonly _allAnsweredQuestions$: Observable<
    {
      answeredDate: ISODate;
      chosen: Option;
      correct: VowelEntity;
      type: QuestionElement;
    }[]
  >;

  private readonly _answered$: Observable<boolean | undefined>;

  private readonly _currentQuestionIndex$: Observable<number | undefined>;

  private readonly _currentSession$: Observable<Session | undefined>;

  private readonly _finished$: Observable<boolean | undefined>;

  private readonly store$ = inject(Store);

  private readonly _movingAverages$: Observable<IMovingAverage[] | undefined> =
    this.store$.select(rootSelectors.selectMovingAverages);

  private readonly _openedQuiz$: Observable<Quiz | undefined>;

  private readonly _question$: Observable<Question | undefined>;

  private readonly _questions$: Observable<Question[] | undefined>;

  private readonly _questionsLength$: Observable<number | undefined>;

  private readonly _quizzes$: Observable<Quiz[]>;

  private readonly _selectedAnswer$: Observable<undefined | VowelId>;

  private readonly _state$: Observable<State | undefined>;

  private readonly _statsBySession$: Observable<IStatistics[] | undefined> =
    this.store$.select(rootSelectors.selectStatsBySession);

  private readonly _totalStats$: Observable<IStatistics | undefined> =
    this.store$.select(rootSelectors.selectTotalStats);

  constructor() {
    this._finished$ = this.store$.select(rootSelectors.selectFinished);

    this._quizzes$ = this.store$.select(quizzesSelectors.selectAllQuizzes);
    this._openedQuiz$ = this.store$.select(rootSelectors.selectCurrentQuiz);
    this._selectedAnswer$ = this.store$.select(
      rootSelectors.selectCurrentQuestionSelectedAnswer,
    );
    this._state$ = this.store$.select(rootSelectors.selectAppState);
    this._currentSession$ = this.store$.select(
      rootSelectors.selectCurrentSession,
    );
    this._questions$ = this.store$
      .select(rootSelectors.selectCurrentSessionQuestions)
      .pipe(map(q => (q ? Object.values(q) : undefined)));
    this._question$ = this.store$.select(rootSelectors.selectCurrentQuestion);
    this._currentQuestionIndex$ = this.store$.select(
      rootSelectors.selectCurrentQuestionIndex,
    );

    this._answered$ = this.store$.select(
      rootSelectors.selectCurrentQuestionAnswered,
    );
    this._questionsLength$ = this.store$.select(
      rootSelectors.selectQuestionsLength,
    );

    this._allAnsweredQuestions$ = this.store$.select(
      rootSelectors.selectAllAnsweredQuestions,
    );
  }

  public answerCurrent() {
    // Get current question to dispatch with questionId
    this.store$
      .select(rootSelectors.selectCurrentQuestion)
      .pipe(
        take(1),
        filter((q): q is Question => q !== undefined),
      )
      .subscribe(question => {
        this.store$.dispatch(
          questionsActions.answerQuestion({
            date: new Date().toISOString(),
            questionId: question.id,
          }),
        );
      });
  }

  goBack() {
    this.store$.dispatch(rootActions.goBack());
  }

  public goToNewSession() {
    this.store$.dispatch(sessionsActions.goToNewSession());
  }

  public next() {
    // Get current session and questions length
    this.store$
      .select(rootSelectors.selectCurrentSession)
      .pipe(
        take(1),
        filter((s): s is Session => s !== undefined),
        withLatestFrom(this.store$.select(rootSelectors.selectQuestionsLength)),
      )
      .subscribe(([session, questionsLength]) => {
        this.store$.dispatch(
          sessionsActions.nextQuestion({
            questionsLength: questionsLength ?? 0,
            sessionId: session.id,
          }),
        );
      });
  }

  nextOptionSound(option: Option) {
    const sounds = option.sounds ?? [];
    if (sounds.length === 0) {
      return;
    }

    const currentIndex = option.soundIndex ?? 0;
    const soundIndex = (currentIndex + 1) % sounds.length;

    // Get current question to dispatch with questionId
    this.store$
      .select(rootSelectors.selectCurrentQuestion)
      .pipe(
        take(1),
        filter((q): q is Question => q !== undefined),
      )
      .subscribe(question => {
        this.store$.dispatch(
          questionsActions.updateOptionSoundIndex({
            optionId: option.id,
            questionId: question.id,
            soundIndex,
          }),
        );
      });
  }

  nextQuestionSound(vowel: VowelEntity) {
    const currentForType = vowel as VowelEntity & { soundIndex?: number };
    const sounds = vowel.sounds ?? [];
    if (sounds.length === 0) {
      return;
    }

    const currentIndex = currentForType.soundIndex ?? 0;
    const soundIndex = (currentIndex + 1) % sounds.length;

    // Get current question to dispatch with questionId
    this.store$
      .select(rootSelectors.selectCurrentQuestion)
      .pipe(
        take(1),
        filter((q): q is Question => q !== undefined),
      )
      .subscribe(question => {
        this.store$.dispatch(
          questionsActions.updateQuestionSoundIndex({
            questionId: question.id,
            soundIndex,
          }),
        );
      });
  }

  public openQuiz(quizId: QuizId) {
    this.store$.dispatch(quizzesActions.openQuiz({ quizId }));
  }

  practiceOpened(quizId: QuizId) {
    this.store$.dispatch(quizzesActions.practiceOpened({ quizId }));
  }

  public previousQuestion() {
    // Get current session to dispatch with sessionId
    this.store$
      .select(rootSelectors.selectCurrentSession)
      .pipe(
        take(1),
        filter((s): s is Session => s !== undefined),
      )
      .subscribe(session => {
        this.store$.dispatch(
          sessionsActions.previousQuestion({ sessionId: session.id }),
        );
      });
  }

  public selectAnswer(selectedAnswer: VowelId): void {
    // Get current question to dispatch with questionId
    this.store$
      .select(rootSelectors.selectCurrentQuestion)
      .pipe(
        take(1),
        filter((q): q is Question => q !== undefined),
      )
      .subscribe(question => {
        this.store$.dispatch(
          questionsActions.selectAnswer({
            questionId: question.id,
            selectedAnswer,
          }),
        );
      });
  }
}
