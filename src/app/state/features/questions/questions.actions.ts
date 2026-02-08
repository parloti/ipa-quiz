import type { OptionId, Question, QuestionId, VowelId } from '@app/models';

import { createAction, props } from '@ngrx/store';

import { featureNames } from '../../common';
import { formatType } from '../../factory';

const SOURCE = '[Questions]';
const featureName = featureNames.questions;

/**
 * Action to add questions to a session.
 */
const addMany = createAction(
  formatType(SOURCE, featureName, 'Add Many'),
  props<{
    questions: Question[];
  }>(),
);

/**
 * Action to select an answer for a question.
 */
const selectAnswer = createAction(
  formatType(SOURCE, featureName, 'Select Answer'),
  props<{
    questionId: QuestionId;
    selectedAnswer: VowelId;
  }>(),
);

/**
 * Action to mark a question as answered.
 */
const answerQuestion = createAction(
  formatType(SOURCE, featureName, 'Answer Question'),
  props<{
    date: string;
    questionId: QuestionId;
  }>(),
);

/**
 * Action to update the sound index for a question.
 */
const updateQuestionSoundIndex = createAction(
  formatType(SOURCE, featureName, 'Update Question Sound Index'),
  props<{
    questionId: QuestionId;
    soundIndex: number;
  }>(),
);

/**
 * Action to update the sound index for an option.
 */
const updateOptionSoundIndex = createAction(
  formatType(SOURCE, featureName, 'Update Option Sound Index'),
  props<{
    optionId: OptionId;
    questionId: QuestionId;
    soundIndex: number;
  }>(),
);

/**
 * All questions feature actions.
 */
const questionsActions = {
  addMany,
  answerQuestion,
  selectAnswer,
  updateOptionSoundIndex,
  updateQuestionSoundIndex,
} as const;

export {
  addMany,
  answerQuestion,
  questionsActions,
  selectAnswer,
  updateOptionSoundIndex,
  updateQuestionSoundIndex,
};
