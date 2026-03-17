import type { VowelModel } from '@app/models';

import { beforeEach, describe, expect, it } from 'vitest';

import type { MockQuizService } from './quiz.component.test-helpers';

import { QuizComponent } from './quiz.component';
import {
  getActions,
  setupQuizComponentTest,
} from './quiz.component.test-helpers';

describe(QuizComponent, () => {
  let component: QuizComponent;
  let mockQuizService: MockQuizService;
  let testVowel: VowelModel;

  beforeEach(async () => {
    ({ component, mockQuizService, testVowel } =
      await setupQuizComponentTest());
  });

  it('creates the component', () => {
    expect(component).toBeDefined();
  });

  it('calls service actions', () => {
    const actions = getActions(component);

    actions.onNext();
    actions.onPrevious();
    actions.onVerify();
    actions.onNewSession();

    expect(mockQuizService.next).toHaveBeenCalledTimes(1);
    expect(mockQuizService.previousQuestion).toHaveBeenCalledTimes(1);
    expect(mockQuizService.answerCurrent).toHaveBeenCalledTimes(1);
    expect(mockQuizService.goToNewSession).toHaveBeenCalledTimes(1);
  });

  it('selects the current answer', () => {
    getActions(component).selectAnswer(testVowel.id);

    expect(mockQuizService.selectAnswer).toHaveBeenCalledWith(testVowel.id);
  });
});
