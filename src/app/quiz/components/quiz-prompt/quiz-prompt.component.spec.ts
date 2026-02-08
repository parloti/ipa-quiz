import type { ComponentFixture } from '@angular/core/testing';
import type { Question, VowelModel } from '@app/models';

import { TestBed } from '@angular/core/testing';
import { QuestionElement } from '@app/models';
import { vowels } from '@app/root';
import { describe, expect, it } from 'vitest';

import { QuizPromptComponent } from './quiz-prompt.component';

const requireText = (value: null | string, message: string): string => {
  if (value === null || value.length === 0) {
    throw new Error(message);
  }

  return value;
};

const getTestVowel = (): VowelModel => {
  const [vowel] = Object.values(vowels) as VowelModel[];
  if (vowel === void 0) {
    throw new Error('Expected vowel fixture.');
  }
  return vowel;
};

const buildQuestion = (vowel: VowelModel): Question =>
  ({
    answered: false,
    index: 0,
    options: {},
    selectedAnswer: void 0,
    type: QuestionElement.Letter,
    vowel,
  }) as Question;

describe(QuizPromptComponent, () => {
  it('renders the question prompt', async () => {
    await TestBed.configureTestingModule({
      imports: [QuizPromptComponent],
    }).compileComponents();

    const vowel = getTestVowel();
    const question = buildQuestion(vowel);

    const fixture: ComponentFixture<QuizPromptComponent> =
      TestBed.createComponent(QuizPromptComponent);

    fixture.componentRef.setInput('index', 0);
    fixture.componentRef.setInput('question', question);
    fixture.detectChanges();

    const content = requireText(
      (fixture.nativeElement as HTMLElement).textContent,
      'Expected prompt content.',
    );

    expect(content).toContain(vowel.letter);
  });
});
