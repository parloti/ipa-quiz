import type {
  OptionId,
  Question,
  QuestionId,
  SessionId,
  VowelId,
} from '@app/models';
import type { Dictionary } from '@ngrx/entity';
import type { Store } from '@ngrx/store';
import type { Observable } from 'rxjs';

import { inject, Injectable as injectable } from '@angular/core';
import { Store as storeToken } from '@ngrx/store';

import { questionsActions } from './questions.actions';
import { questionsSelectors } from './questions.selectors';

/**
 * Facade for the questions feature state.
 * Provides a simplified interface for accessing and manipulating questions.
 */
@injectable({
  providedIn: 'root',
})
export class QuestionsFacade {
  private readonly store$ = inject<Store>(storeToken);

  public readonly entities$: Observable<Dictionary<Question>> =
    this.store$.select(questionsSelectors.selectQuestionsEntities);

  public readonly questions$: Observable<Question[]> = this.store$.select(
    questionsSelectors.selectAllQuestions,
  );

  public addQuestions(questions: Question[]): void {
    this.store$.dispatch(questionsActions.addMany({ questions }));
  }

  public answerQuestion(questionId: QuestionId, date: string): void {
    this.store$.dispatch(questionsActions.answerQuestion({ date, questionId }));
  }

  public getById(questionId: QuestionId): Observable<Question | undefined> {
    return this.store$.select(
      questionsSelectors.selectQuestionById(questionId),
    );
  }

  public getBySessionId(sessionId: SessionId): Observable<Question[]> {
    return this.store$.select(
      questionsSelectors.selectQuestionsBySessionId(sessionId),
    );
  }

  public selectAnswer(questionId: QuestionId, selectedAnswer: VowelId): void {
    this.store$.dispatch(
      questionsActions.selectAnswer({ questionId, selectedAnswer }),
    );
  }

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

  public updateQuestionSoundIndex(
    questionId: QuestionId,
    soundIndex: number,
  ): void {
    this.store$.dispatch(
      questionsActions.updateQuestionSoundIndex({ questionId, soundIndex }),
    );
  }
}
