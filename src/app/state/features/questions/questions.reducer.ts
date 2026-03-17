import type { Question } from '@app/models';
import type { EntityAdapter, EntityState } from '@ngrx/entity';

import { createReducer, on } from '@ngrx/store';
import { immerOn } from 'ngrx-immer/store';

import { createStandardEntityAdapter } from '../../utils';
import { questionsActions } from './questions.actions';

const questionsAdapter: EntityAdapter<Question> =
  createStandardEntityAdapter<Question>({
    sortComparer: (question1, question2) => question1.index - question2.index,
  });

type QuestionsState = EntityState<Question>;

const initialQuestionsState: QuestionsState =
  questionsAdapter.getInitialState();

const questionsReducer = createReducer(
  initialQuestionsState,
  on(questionsActions.addMany, (state, { questions }) =>
    questionsAdapter.addMany(questions, state),
  ),
  immerOn(
    questionsActions.selectAnswer,
    (state, { questionId, selectedAnswer }) => {
      const question = state.entities[questionId];
      if (question !== void 0) {
        question.selectedAnswer = selectedAnswer;
      }
      return state;
    },
  ),
  immerOn(questionsActions.answerQuestion, (state, { date, questionId }) => {
    const question = state.entities[questionId];
    if (question !== void 0) {
      question.answered = true;
      question.answeredDate = date as Question['answeredDate'];
    }
    return state;
  }),
  immerOn(
    questionsActions.updateQuestionSoundIndex,
    (state, { questionId, soundIndex }) => {
      const question = state.entities[questionId];
      if (question !== void 0) {
        (question as { soundIndex?: number }).soundIndex = soundIndex;
      }
      return state;
    },
  ),
  immerOn(
    questionsActions.updateOptionSoundIndex,
    (state, { optionId, questionId, soundIndex }) => {
      const question = state.entities[questionId];
      const option = question?.options[optionId];
      if (option !== void 0) {
        option.soundIndex = soundIndex;
      }
      return state;
    },
  ),
);

export {
  initialQuestionsState,
  questionsAdapter,
  questionsReducer,
  type QuestionsState,
};
