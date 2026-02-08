import type { Signal } from '@angular/core';
import { computed, inject, Injectable as injectable } from '@angular/core';
import type {
  IMovingAverage,
  ISODate,
  IStatistics,
  Option,
  Question,
  Quiz,
  QuizId,
  Session,
  State,
  VowelEntity,
  VowelId,
  VowelModel,
} from '@app/models';
import {
  AppStore,
  QuestionsStore,
  QuizzesStore,
  SessionMethods,
  SessionsStore,
} from '@app/state';

import { QuizServiceLegacy } from './quiz.service.legacy';

type AppStoreInstance = InstanceType<typeof AppStore>;

const toQuestionsArray = (
  questionsRecord: Record<number, Question>,
): Question[] => Object.values(questionsRecord);

const createQuestionsSignal = (
  appStore: AppStoreInstance,
): Signal<Question[] | undefined> =>
  computed(() => {
    const questionsRecord = appStore.currentSessionQuestions();
    if (questionsRecord === void 0) {
      return void 0;
    }

    return toQuestionsArray(questionsRecord);
  });

/**
 * Service for quiz-related operations.
 * Bridges components with signal stores.
 */
@injectable({
  providedIn: 'root',
})
export class QuizService extends QuizServiceLegacy {
  private readonly appStore = inject(AppStore);

  /** Answered questions used for analytics and charts. */
  public readonly allAnsweredQuestions = this.appStore.allAnsweredQuestions;

  /** Tracks whether the active question has been answered. */
  public readonly answered: Signal<boolean | undefined> =
    this.appStore.currentQuestionAnswered;

  /** Index of the active question in the current session. */
  public readonly currentQuestionIndex: Signal<number | undefined> =
    this.appStore.currentQuestionIndex;

  /** The session currently in progress, if any. */
  public readonly currentSession: Signal<Session | undefined> =
    this.appStore.currentSession;

  /** Indicates when all questions in the session are answered. */
  public readonly finished: Signal<boolean | undefined> =
    this.appStore.finished;

  /** Moving averages for completed sessions. */
  public readonly movingAverages: Signal<IMovingAverage[]> =
    this.appStore.movingAverages;

  private readonly quizzesStore = inject(QuizzesStore);

  /** The quiz currently opened in the UI. */
  public readonly openedQuiz: Signal<Quiz | undefined> =
    this.quizzesStore.currentQuiz;

  /** The active question, if available. */
  public readonly question: Signal<Question | undefined> =
    this.appStore.currentQuestion;

  /** Questions in the current session as an ordered array. */
  public readonly questions: Signal<Question[] | undefined> =
    createQuestionsSignal(this.appStore);

  /** Number of questions in the active session. */
  public readonly questionsLength: Signal<number | undefined> =
    this.appStore.questionsLength;

  /** All quizzes sorted by creation date. */
  public readonly quizzes: Signal<Quiz[]> = this.quizzesStore.sortedQuizzes;

  /** The selected answer for the current question. */
  public readonly selectedAnswer: Signal<undefined | VowelId> =
    this.appStore.currentQuestionSelectedAnswer;

  /** The full application state (for cloud sync). */
  public readonly state: Signal<State> = this.appStore.appState;

  /** Statistics by session. */
  public readonly statsBySession: Signal<IStatistics[]> =
    this.appStore.statsBySession;

  /** Total stats across all sessions. */
  public readonly totalStats: Signal<IStatistics> = this.appStore.totalStats;

  private readonly questionsStore = inject(QuestionsStore);

  private readonly sessionMethods = inject(SessionMethods);

  private readonly sessionsStore = inject(SessionsStore);

  /**
   * Answer the current question and store the timestamp.
   * @example
   * ```typescript
   * quizService.answerCurrent();
   * ```
   */
  public answerCurrent(): void {
    const question = this.question();
    if (question !== void 0) {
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
   * quizService.goBack();
   * ```
   */
  public goBack(): void {
    this.appStore.goBack();
  }

  /**
   * Go to a new session (creates a new session for the current quiz).
   * @example
   * ```typescript
   * quizService.goToNewSession();
   * ```
   */
  public goToNewSession(): void {
    this.sessionMethods.goToNewSession(void 0);
  }

  /**
   * Go to the next question.
   * @example
   * ```typescript
   * quizService.next();
   * ```
   */
  public next(): void {
    const session = this.currentSession();
    const length = this.questionsLength();
    if (session !== void 0 && length !== void 0) {
      this.sessionsStore.nextQuestion(session.id, length);
    }
  }

  /**
   * Cycle to the next sound for an option.
   * @param option The option to advance.
   * @example
   * ```typescript
   * quizService.nextOptionSound(option);
   * ```
   */
  public nextOptionSound(option: Option): void {
    const sounds = option.sounds ?? [];
    if (sounds.length === 0) {
      return;
    }

    const currentIndex = option.soundIndex ?? 0;
    const soundIndex = (currentIndex + 1) % sounds.length;

    const question = this.question();
    if (question !== void 0) {
      this.questionsStore.updateOptionSoundIndex(
        question.id,
        option.id,
        soundIndex,
      );
    }
  }

  /**
   * Cycle to the next sound for the question vowel.
   * @param vowel The vowel to advance.
   * @example
   * ```typescript
   * quizService.nextQuestionSound(vowel);
   * ```
   */
  public nextQuestionSound(vowel: VowelEntity | VowelModel): void {
    const currentForType = vowel as VowelEntity & { soundIndex?: number };
    const sounds = vowel.sounds ?? [];
    if (sounds.length === 0) {
      return;
    }

    const currentIndex = currentForType.soundIndex ?? 0;
    const soundIndex = (currentIndex + 1) % sounds.length;

    const question = this.question();
    if (question !== void 0) {
      this.questionsStore.updateQuestionSoundIndex(question.id, soundIndex);
    }
  }

  /**
   * Open a quiz (navigate to quiz home).
   * @param quizId Identifier of the quiz to open.
   * @example
   * ```typescript
   * quizService.openQuiz(quizId);
   * ```
   */
  public openQuiz(quizId: QuizId): void {
    this.quizzesStore.openQuiz(quizId);
  }

  /**
   * Handle practice opened - either resume or start a new session.
   * @param quizId Identifier of the quiz to practice.
   * @example
   * ```typescript
   * quizService.practiceOpened(quizId);
   * ```
   */
  public practiceOpened(quizId: QuizId): void {
    // Set current quiz ID
    this.quizzesStore.setCurrentQuizId(quizId);

    const quiz = this.quizzesStore.getById(quizId);
    if (quiz !== void 0) {
      this.sessionMethods.practiceOpened(quiz);
    }
  }

  /**
   * Go to the previous question.
   * @example
   * ```typescript
   * quizService.previousQuestion();
   * ```
   */
  public previousQuestion(): void {
    const session = this.currentSession();
    if (session !== void 0) {
      this.sessionsStore.previousQuestion(session.id);
    }
  }

  /**
   * Select an answer for the current question.
   * @param selectedAnswer Identifier of the chosen vowel.
   * @example
   * ```typescript
   * quizService.selectAnswer(selectedAnswer);
   * ```
   */
  public selectAnswer(selectedAnswer: VowelId): void {
    const question = this.question();
    if (question !== void 0) {
      this.questionsStore.selectAnswer(question.id, selectedAnswer);
    }
  }
}
