import type { EntityAdapter, EntityState } from '@ngrx/entity';

import { createReducer, on } from '@ngrx/store';
import { immerOn } from 'ngrx-immer/store';

import type { Question } from '../../../models/question';

import { createStandardEntityAdapter } from '../../utils';
import { questionsActions } from './questions.actions';

/**
 * Entity adapter for questions.
 */
export const questionsAdapter: EntityAdapter<Question> =
  createStandardEntityAdapter<Question>({
    sortComparer: (question1, question2) => question1.index - question2.index,
  });

/**
 * The state for the questions feature.
 */
export type QuestionsState = EntityState<Question>;

/**
 * The initial state for the questions feature.
 */
export const initialQuestionsState: QuestionsState =
  questionsAdapter.getInitialState();

/**
 * The reducer for the questions feature.
 */
export const questionsReducer = createReducer(
  initialQuestionsState,
  on(questionsActions.addMany, (state, { questions }) =>
    questionsAdapter.addMany(questions, state),
  ),
  immerOn(
    questionsActions.selectAnswer,
    (state, { questionId, selectedAnswer }) => {
      const question = state.entities[questionId];
      if (question) {
        question.selectedAnswer = selectedAnswer;
      }
      return state;
    },
  ),
  immerOn(questionsActions.answerQuestion, (state, { date, questionId }) => {
    const question = state.entities[questionId];
    if (question) {
      question.answered = true;
      question.answeredDate = date as Question['answeredDate'];
    }
    return state;
  }),
  immerOn(
    questionsActions.updateQuestionSoundIndex,
    (state, { questionId, soundIndex }) => {
      const question = state.entities[questionId];
      if (question) {
        (question as { soundIndex?: number }).soundIndex = soundIndex;
      }
      return state;
    },
  ),
  immerOn(
    questionsActions.updateOptionSoundIndex,
    (state, { optionId, questionId, soundIndex }) => {
      const question = state.entities[questionId];
      if (question?.options[optionId]) {
        question.options[optionId].soundIndex = soundIndex;
      }
      return state;
    },
  ),
);
