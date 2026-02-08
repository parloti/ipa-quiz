import type { Signal } from '@angular/core';
import type {
  IMovingAverage,
  IStatistics,
  Option,
  Question,
  QuestionElement,
  Quiz,
  Session,
  State,
  VowelEntity,
  VowelId,
} from '@app/models';
import type { Observable } from 'rxjs';

import { toObservable } from '@angular/core/rxjs-interop';

/**
 * Legacy Observable facade for quiz signals.
 */
export abstract class QuizServiceLegacy {
  /**
   * Observable view of answered questions.
   * @returns The answered question stream.
   * @deprecated Use `allAnsweredQuestions` signal instead.
   */
  public get allAnsweredQuestions$(): Observable<
    {
      answeredDate: Question['answeredDate'];
      chosen: Option;
      correct: VowelEntity;
      type: QuestionElement;
    }[]
  > {
    return toObservable(this.allAnsweredQuestions);
  }

  /**
   * Observable view of the current answer status.
   * @returns The answered state stream.
   * @deprecated Use `answered` signal instead.
   */
  public get answered$(): Observable<boolean | undefined> {
    return toObservable(this.answered);
  }

  /**
   * Observable view of the current question index.
   * @returns The question index stream.
   * @deprecated Use `currentQuestionIndex` signal instead.
   */
  public get currentQuestionIndex$(): Observable<number | undefined> {
    return toObservable(this.currentQuestionIndex);
  }

  /**
   * Observable view of the current session.
   * @returns The current session stream.
   * @deprecated Use `currentSession` signal instead.
   */
  public get currentSession$(): Observable<Session | undefined> {
    return toObservable(this.currentSession);
  }

  /**
   * Observable view of whether the session is finished.
   * @returns The finished flag stream.
   * @deprecated Use `finished` signal instead.
   */
  public get finished$(): Observable<boolean | undefined> {
    return toObservable(this.finished);
  }

  /**
   * Observable view of moving averages.
   * @returns The moving averages stream.
   * @deprecated Use `movingAverages` signal instead.
   */
  public get movingAverages$(): Observable<IMovingAverage[]> {
    return toObservable(this.movingAverages);
  }

  /**
   * Observable view of the opened quiz.
   * @returns The opened quiz stream.
   * @deprecated Use `openedQuiz` signal instead.
   */
  public get openedQuiz$(): Observable<Quiz | undefined> {
    return toObservable(this.openedQuiz);
  }

  /**
   * Observable view of the current question.
   * @returns The current question stream.
   * @deprecated Use `question` signal instead.
   */
  public get question$(): Observable<Question | undefined> {
    return toObservable(this.question);
  }

  /**
   * Observable view of the current session questions.
   * @returns The questions stream.
   * @deprecated Use `questions` signal instead.
   */
  public get questions$(): Observable<Question[] | undefined> {
    return toObservable(this.questions);
  }

  /**
   * Observable view of the current session question count.
   * @returns The question count stream.
   * @deprecated Use `questionsLength` signal instead.
   */
  public get questionsLength$(): Observable<number | undefined> {
    return toObservable(this.questionsLength);
  }

  /**
   * Observable view of quizzes list.
   * @returns The quizzes stream.
   * @deprecated Use `quizzes` signal instead.
   */
  public get quizzes$(): Observable<Quiz[]> {
    return toObservable(this.quizzes);
  }

  /**
   * Observable view of the selected answer.
   * @returns The selected answer stream.
   * @deprecated Use `selectedAnswer` signal instead.
   */
  public get selectedAnswer$(): Observable<undefined | VowelId> {
    return toObservable(this.selectedAnswer);
  }

  /**
   * Observable view of the full app state.
   * @returns The state stream.
   * @deprecated Use `state` signal instead.
   */
  public get state$(): Observable<State> {
    return toObservable(this.state);
  }

  /**
   * Observable view of per-session stats.
   * @returns The session stats stream.
   * @deprecated Use `statsBySession` signal instead.
   */
  public get statsBySession$(): Observable<IStatistics[]> {
    return toObservable(this.statsBySession);
  }

  /**
   * Observable view of total stats.
   * @returns The total stats stream.
   * @deprecated Use `totalStats` signal instead.
   */
  public get totalStats$(): Observable<IStatistics> {
    return toObservable(this.totalStats);
  }

  protected abstract allAnsweredQuestions: Signal<
    {
      answeredDate: Question['answeredDate'];
      chosen: Option;
      correct: VowelEntity;
      type: QuestionElement;
    }[]
  >;

  protected abstract answered: Signal<boolean | undefined>;

  protected abstract currentQuestionIndex: Signal<number | undefined>;

  protected abstract currentSession: Signal<Session | undefined>;

  protected abstract finished: Signal<boolean | undefined>;

  protected abstract movingAverages: Signal<IMovingAverage[]>;

  protected abstract openedQuiz: Signal<Quiz | undefined>;

  protected abstract question: Signal<Question | undefined>;

  protected abstract questions: Signal<Question[] | undefined>;

  protected abstract questionsLength: Signal<number | undefined>;

  protected abstract quizzes: Signal<Quiz[]>;

  protected abstract selectedAnswer: Signal<undefined | VowelId>;

  protected abstract state: Signal<State>;

  protected abstract statsBySession: Signal<IStatistics[]>;

  protected abstract totalStats: Signal<IStatistics>;
}
