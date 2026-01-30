import type { Dictionary } from '@ngrx/entity';
import type { Observable } from 'rxjs';

import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import type { OptionId } from '../../../models/option';
import type { Question, QuestionId } from '../../../models/question';
import type { SessionId } from '../../../models/session';
import type { VowelId } from '../../../models/vowel';

import { questionsActions } from './questions.actions';
import { questionsSelectors } from './questions.selectors';

/**
 * Facade for the questions feature state.
 * Provides a simplified interface for accessing and manipulating questions.
 */
@Injectable({
  providedIn: 'root',
})
export class QuestionsFacade {
  private readonly store$ = inject(Store);

  /**
   * All questions entities.
   */
  public readonly entities$: Observable<Dictionary<Question>> =
    this.store$.select(questionsSelectors.selectQuestionsEntities);

  /**
   * All questions as an array.
   */
  public readonly questions$: Observable<Question[]> = this.store$.select(
    questionsSelectors.selectAllQuestions,
  );

  /**
   * Add questions to the store.
   * @param questions The questions to add.
   * @example
   * ```typescript
   * ```
   */
  public addQuestions(questions: Question[]): void {
    this.store$.dispatch(questionsActions.addMany({ questions }));
  }

  /**
   * Mark a question as answered.
   * @param questionId The question ID.
   * @param date The answer date.
   * @example
   * ```typescript
   * ```
   */
  public answerQuestion(questionId: QuestionId, date: string): void {
    this.store$.dispatch(questionsActions.answerQuestion({ date, questionId }));
  }

  /**
   * Get a question by its ID.
   * @param questionId The question ID.
   * @returns An observable of the question.
   * @example
   * ```typescript
   * ```
   */
  public getById(questionId: QuestionId): Observable<Question | undefined> {
    return this.store$.select(
      questionsSelectors.selectQuestionById(questionId),
    );
  }

  /**
   * Get questions by session ID.
   * @param sessionId The session ID.
   * @returns An observable of the questions for the session.
   * @example
   * ```typescript
   * ```
   */
  public getBySessionId(sessionId: SessionId): Observable<Question[]> {
    return this.store$.select(
      questionsSelectors.selectQuestionsBySessionId(sessionId),
    );
  }

  /**
   * Select an answer for a question.
   * @param questionId The question ID.
   * @param selectedAnswer The selected answer vowel ID.
   * @example
   * ```typescript
   * ```
   */
  public selectAnswer(questionId: QuestionId, selectedAnswer: VowelId): void {
    this.store$.dispatch(
      questionsActions.selectAnswer({ questionId, selectedAnswer }),
    );
  }

  /**
   * Update the sound index for an option.
   * @param questionId The question ID.
   * @param optionId The option ID.
   * @param soundIndex The new sound index.
   * @example
   * ```typescript
   * ```
   */
  public updateOptionSoundIndex(
    questionId: QuestionId,
    optionId: OptionId,
    soundIndex: number,
  ): void {
    this.store$.dispatch(
      questionsActions.updateOptionSoundIndex({
        optionId,
        questionId,
        soundIndex,
      }),
    );
  }

  /**
   * Update the sound index for a question.
   * @param questionId The question ID.
   * @param soundIndex The new sound index.
   * @example
   * ```typescript
   * ```
   */
  public updateQuestionSoundIndex(
    questionId: QuestionId,
    soundIndex: number,
  ): void {
    this.store$.dispatch(
      questionsActions.updateQuestionSoundIndex({ questionId, soundIndex }),
    );
  }
}
