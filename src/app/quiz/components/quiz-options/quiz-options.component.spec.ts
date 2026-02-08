import type { ComponentFixture } from '@angular/core/testing';
import type { Option, OptionId, VowelId } from '@app/models';

import { TestBed } from '@angular/core/testing';
import { QuestionElement } from '@app/models';
import { identity } from 'ts-brand';
import { describe, expect, it } from 'vitest';

import { QuizOptionsComponent } from './quiz-options.component';

describe(QuizOptionsComponent, () => {
  const optionId1 = identity<OptionId>('option-1');
  const optionId2 = identity<OptionId>('option-2');
  const options: Record<OptionId, Option> = {
    [optionId1]: {
      id: optionId1,
      letter: 'i',
      name: 'Test Option 1',
      type: QuestionElement.Name,
      vowelId: 'vowel-1' as VowelId,
    },
    [optionId2]: {
      id: optionId2,
      letter: 'u',
      name: 'Test Option 2',
      type: QuestionElement.Name,
      vowelId: 'vowel-2' as VowelId,
    },
  };

  it('renders the options list', async () => {
    await TestBed.configureTestingModule({
      imports: [QuizOptionsComponent],
    }).compileComponents();

    const fixture: ComponentFixture<QuizOptionsComponent> =
      TestBed.createComponent(QuizOptionsComponent);

    fixture.componentRef.setInput('answered', false);
    fixture.componentRef.setInput('correctOptionId', optionId1);
    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('selectedAnswer', void 0);
    fixture.detectChanges();

    const radioButtons = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll('mat-radio-button');

    expect(radioButtons).toHaveLength(2);
  });
});
