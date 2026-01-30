import { createAction, props } from '@ngrx/store';

import type { OptionId } from '../../../models/option';
import type { Question, QuestionId } from '../../../models/question';
import type { VowelId } from '../../../models/vowel';

import { featureNames } from '../../common';
import { formatType } from '../../factory/creators/format-type';

const SOURCE = '[Questions]';
const featureName = featureNames.questions;

/**
 * Action to add questions to a session.
 */
export const addMany = createAction(
  formatType(SOURCE, featureName, 'Add Many'),
  props<{
    /** The questions to add */
    questions: Question[];
  }>(),
);

/**
 * Action to select an answer for a question.
 */
export const selectAnswer = createAction(
  formatType(SOURCE, featureName, 'Select Answer'),
  props<{
    questionId: QuestionId;
    selectedAnswer: VowelId;
  }>(),
);

/**
 * Action to mark a question as answered.
 */
export const answerQuestion = createAction(
  formatType(SOURCE, featureName, 'Answer Question'),
  props<{
    date: string;
    questionId: QuestionId;
  }>(),
);

/**
 * Action to update the sound index for a question.
 */
export const updateQuestionSoundIndex = createAction(
  formatType(SOURCE, featureName, 'Update Question Sound Index'),
  props<{
    questionId: QuestionId;
    soundIndex: number;
  }>(),
);

/**
 * Action to update the sound index for an option.
 */
export const updateOptionSoundIndex = createAction(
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
export const questionsActions = {
  addMany,
  answerQuestion,
  selectAnswer,
  updateOptionSoundIndex,
  updateQuestionSoundIndex,
} as const;
