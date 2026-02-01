import type { Signal } from '@angular/core';
import type { Observable } from 'rxjs';

import { computed, inject, Injectable } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { map } from 'rxjs';

import type { IMovingAverage } from '../models/imoving-average';
import type { ISODate } from '../models/iso-date';
import type { IStatistics } from '../models/istatistics';
import type { Option } from '../models/option';
import type { Question } from '../models/question';
import type { QuestionElement } from '../models/question-element';
import type { Quiz, QuizId } from '../models/quiz';
import type { Session } from '../models/session';
import type { State } from '../models/state';
import type { VowelEntity, VowelId, VowelModel } from '../models/vowel';

import {
  AppStore,
  QuestionsStore,
  QuizzesStore,
  SessionMethods,
  SessionsStore,
} from '../state';

/**
 * Service for quiz-related operations.
 * Bridges components with signal stores.
 */
@Injectable({
  providedIn: 'root',
})
export class QuizService {
  private readonly appStore = inject(AppStore);

  /**
   * All answered questions for analytics.
   */
  readonly allAnsweredQuestions = this.appStore.allAnsweredQuestions;

  /**
   * Whether the current question has been answered.
   */
  readonly answered: Signal<boolean | undefined> =
    this.appStore.currentQuestionAnswered;

  /**
   * The current question index.
   */
  readonly currentQuestionIndex: Signal<number | undefined> =
    this.appStore.currentQuestionIndex;

  /**
   * The current session.
   */
  readonly currentSession: Signal<Session | undefined> =
    this.appStore.currentSession;

  /**
   * Whether the current session is finished.
   */
  readonly finished: Signal<boolean | undefined> = this.appStore.finished;

  // ==================== Signals (preferred) ====================

  /**
   * Moving averages for completed sessions.
   */
  readonly movingAverages: Signal<IMovingAverage[]> =
    this.appStore.movingAverages;

  private readonly quizzesStore = inject(QuizzesStore);

  /**
   * The currently opened quiz.
   */
  readonly openedQuiz: Signal<Quiz | undefined> = this.quizzesStore.currentQuiz;

  /**
   * The current question.
   */
  readonly question: Signal<Question | undefined> =
    this.appStore.currentQuestion;

  /**
   * Questions for the current session as array.
   */
  readonly questions: Signal<Question[] | undefined> = computed(() => {
    const questionsRecord = this.appStore.currentSessionQuestions();
    return questionsRecord ? Object.values(questionsRecord) : undefined;
  });

  /**
   * Number of questions in the current session.
   */
  readonly questionsLength: Signal<number | undefined> =
    this.appStore.questionsLength;

  /**
   * All quizzes sorted by creation date.
   */
  readonly quizzes: Signal<Quiz[]> = this.quizzesStore.sortedQuizzes;

  /**
   * The selected answer for the current question.
   */
  readonly selectedAnswer: Signal<undefined | VowelId> =
    this.appStore.currentQuestionSelectedAnswer;

  /**
   * The full application state (for cloud sync).
   */
  readonly state: Signal<State> = this.appStore.appState;

  /**
   * Statistics by session.
   */
  readonly statsBySession: Signal<IStatistics[]> = this.appStore.statsBySession;

  /**
   * Total stats across all sessions.
   */
  readonly totalStats: Signal<IStatistics> = this.appStore.totalStats;

  /**
   * @deprecated Use `allAnsweredQuestions` signal instead.
   */
  public get allAnsweredQuestions$(): Observable<
    {
      answeredDate: ISODate;
      chosen: Option;
      correct: VowelEntity;
      type: QuestionElement;
    }[]
  > {
    return toObservable(this.allAnsweredQuestions);
  }

  /**
   * @deprecated Use `answered` signal instead.
   */
  public get answered$(): Observable<boolean | undefined> {
    return toObservable(this.answered);
  }

  /**
   * @deprecated Use `currentQuestionIndex` signal instead.
   */
  public get currentQuestionIndex$(): Observable<number | undefined> {
    return toObservable(this.currentQuestionIndex);
  }

  /**
   * @deprecated Use `currentSession` signal instead.
   */
  public get currentSession$(): Observable<Session | undefined> {
    return toObservable(this.currentSession);
  }

  // ==================== Observable compatibility (for legacy) ====================

  /**
   * @deprecated Use `finished` signal instead.
   */
  public get finished$(): Observable<boolean | undefined> {
    return toObservable(this.finished);
  }

  /**
   * @deprecated Use `movingAverages` signal instead.
   */
  public get movingAverages$(): Observable<IMovingAverage[]> {
    return toObservable(this.movingAverages);
  }

  /**
   * @deprecated Use `openedQuiz` signal instead.
   */
  public get openedQuiz$(): Observable<Quiz | undefined> {
    return toObservable(this.openedQuiz);
  }

  /**
   * @deprecated Use `question` signal instead.
   */
  public get question$(): Observable<Question | undefined> {
    return toObservable(this.question);
  }

  /**
   * @deprecated Use `questions` signal instead.
   */
  public get questions$(): Observable<Question[] | undefined> {
    return toObservable(this.questions);
  }

  /**
   * @deprecated Use `questionsLength` signal instead.
   */
  public get questionsLength$(): Observable<number | undefined> {
    return toObservable(this.questionsLength);
  }

  /**
   * @deprecated Use `quizzes` signal instead.
   */
  public get quizzes$(): Observable<Quiz[]> {
    return toObservable(this.quizzes);
  }

  /**
   * @deprecated Use `selectedAnswer` signal instead.
   */
  public get selectedAnswer$(): Observable<undefined | VowelId> {
    return toObservable(this.selectedAnswer);
  }

  /**
   * @deprecated Use `state` signal instead.
   */
  public get state$(): Observable<State> {
    return toObservable(this.state);
  }

  /**
   * @deprecated Use `statsBySession` signal instead.
   */
  public get statsBySession$(): Observable<IStatistics[]> {
    return toObservable(this.statsBySession);
  }

  /**
   * @deprecated Use `totalStats` signal instead.
   */
  public get totalStats$(): Observable<IStatistics> {
    return toObservable(this.totalStats);
  }

  private readonly questionsStore = inject(QuestionsStore);

  private readonly router = inject(Router);

  private readonly sessionMethods = inject(SessionMethods);

  private readonly sessionsStore = inject(SessionsStore);

  // ==================== Actions ====================

  /**
   * Answer the current question.
   * @example
   * ```typescript
   * ```
   */
  public answerCurrent(): void {
    const question = this.question();
    if (question) {
      this.questionsStore.answerQuestion(
        question.id,
        new Date().toISOString() as ISODate,
      );
    }
  }

  /**
   * Navigate back to the home screen.
   * @example
   * ```typescript
   * ```
   */
  public goBack(): void {
    this.appStore.goBack();
  }

  /**
   * Go to a new session (creates a new session for the current quiz).
   * @example
   * ```typescript
   * ```
   */
  public goToNewSession(): void {
    this.sessionMethods.goToNewSession(undefined);
  }

  /**
   * Go to the next question.
   * @example
   * ```typescript
   * ```
   */
  public next(): void {
    const session = this.currentSession();
    const length = this.questionsLength();
    if (session && length !== undefined) {
      this.sessionsStore.nextQuestion(session.id, length);
    }
  }

  /**
   * Cycle to the next sound for an option.
   * @param option
   * @example
   * ```typescript
   * ```
   */
  public nextOptionSound(option: Option): void {
    const sounds = option.sounds ?? [];
    if (sounds.length === 0) return;

    const currentIndex = option.soundIndex ?? 0;
    const soundIndex = (currentIndex + 1) % sounds.length;

    const question = this.question();
    if (question) {
      this.questionsStore.updateOptionSoundIndex(
        question.id,
        option.id,
        soundIndex,
      );
    }
  }

  /**
   * Cycle to the next sound for the question vowel.
   * @param vowel
   * @example
   * ```typescript
   * ```
   */
  public nextQuestionSound(vowel: VowelEntity | VowelModel): void {
    const currentForType = vowel as VowelEntity & { soundIndex?: number };
    const sounds = vowel.sounds ?? [];
    if (sounds.length === 0) return;

    const currentIndex = currentForType.soundIndex ?? 0;
    const soundIndex = (currentIndex + 1) % sounds.length;

    const question = this.question();
    if (question) {
      this.questionsStore.updateQuestionSoundIndex(question.id, soundIndex);
    }
  }

  /**
   * Open a quiz (navigate to quiz home).
   * @param quizId
   * @example
   * ```typescript
   * ```
   */
  public openQuiz(quizId: QuizId): void {
    this.quizzesStore.openQuiz(quizId);
  }

  /**
   * Handle practice opened - either resume or start a new session.
   * @param quizId
   * @example
   * ```typescript
   * ```
   */
  public practiceOpened(quizId: QuizId): void {
    // Set current quiz ID
    this.quizzesStore.setCurrentQuizId(quizId);

    const quiz = this.quizzesStore.getById(quizId);
    if (quiz) {
      this.sessionMethods.practiceOpened(quiz);
    }
  }

  /**
   * Go to the previous question.
   * @example
   * ```typescript
   * ```
   */
  public previousQuestion(): void {
    const session = this.currentSession();
    if (session) {
      this.sessionsStore.previousQuestion(session.id);
    }
  }

  /**
   * Select an answer for the current question.
   * @param selectedAnswer
   * @example
   * ```typescript
   * ```
   */
  public selectAnswer(selectedAnswer: VowelId): void {
    const question = this.question();
    if (question) {
      this.questionsStore.selectAnswer(question.id, selectedAnswer);
    }
  }
}
