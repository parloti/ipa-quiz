import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { MatRadioChange } from '@angular/material/radio';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Option, OptionId } from '../../../models/option';
import type { VowelId } from '../../../models/vowel';

import { QuestionElement } from '../../../models/question-element';
import { QuizOptionsComponent } from './quiz-options.component';

describe(QuizOptionsComponent, () => {
  let fixture: ComponentFixture<QuizOptionsComponent>;

  const baseVowelId = 'vowel-1' as VowelId;
  const otherVowelId = 'vowel-2' as VowelId;

  const baseOption: Option = {
    id: 'option-1' as OptionId,
    type: QuestionElement.Letter,
    vowelId: baseVowelId,
  } as unknown as Option;

  const otherOption: Option = {
    id: 'option-2' as OptionId,
    type: QuestionElement.Name,
    vowelId: otherVowelId,
  } as unknown as Option;

  const makeOptions = (optionsArr: Option[]): Record<string, Option> => {
    const options: Record<string, Option> = {};
    for (const opt of optionsArr) {
      options[opt.id] = opt;
    }
    return options;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizOptionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizOptionsComponent);
  });

  it('should create', () => {
    const options = makeOptions([baseOption, otherOption]);

    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('correctOptionId', baseVowelId);
    fixture.componentRef.setInput('selectedAnswer', undefined);
    fixture.componentRef.setInput('answered', false);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeDefined();
    expect(fixture.componentInstance.questionElement).toBe(QuestionElement);
    expect(fixture.componentInstance.selectedAnswer$()).toBeUndefined();
    expect(fixture.componentInstance.answered$()).toBe(false);
  });

  it('emits selectAnswer when mat-radio-group changes', () => {
    const selectSpy = vi.fn();
    const options = makeOptions([baseOption, otherOption]);

    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('correctOptionId', baseVowelId);
    fixture.componentRef.setInput('selectedAnswer', undefined);
    fixture.componentRef.setInput('answered', false);
    fixture.detectChanges();

    fixture.componentInstance.selectAnswer$.subscribe(selectSpy);

    const radioGroup = fixture.debugElement.query(By.css('mat-radio-group'));
    if (radioGroup) {
      radioGroup.triggerEventHandler(
        'change',
        new MatRadioChange(undefined as any, baseVowelId),
      );

      expect(selectSpy).toHaveBeenCalledTimes(1);
    }
  });
});
