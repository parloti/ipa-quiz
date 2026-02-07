import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Question } from '../../../models/question';
import type { VowelModel } from '../../../models/vowel';

import { QuestionElement } from '../../../models/question-element';
import { QuizPromptComponent } from './quiz-prompt.component';

describe(QuizPromptComponent, () => {
  let fixture: ComponentFixture<QuizPromptComponent>;

  const baseVowel: VowelModel = {
    constriction: 'Unrounded',
    id: 'vowel-1',
    letter: 'i',
    name: 'Close front unrounded vowel',
    placement: 'Front',
    shape: 'Close',
    symbols: [{ name: 'LATIN SMALL LETTER I', unicodes: ['0069'] }],
  } as unknown as VowelModel;

  const makeQuestion = (
    type: QuestionElement,
    vowelOverrides?: Partial<VowelModel>,
    questionOverrides?: Partial<Question>,
  ): Question =>
    ({
      answered: false,
      index: 0,
      options: {},
      selectedAnswer: undefined,
      type,
      vowel: { ...baseVowel, ...(vowelOverrides ?? {}) },
      ...(questionOverrides ?? {}),
    }) as Question;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizPromptComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizPromptComponent);
  });

  it('renders letter prompt', () => {
    const question = makeQuestion(QuestionElement.Letter);
    fixture.componentRef.setInput('question', question);
    fixture.componentRef.setInput('index', 0);
    fixture.detectChanges();

    expect(fixture.componentInstance.question$()).toStrictEqual(question);

    expect(fixture.nativeElement.textContent).toContain(baseVowel.letter);
  });

  it('renders name prompt', () => {
    const question = makeQuestion(QuestionElement.Name);
    fixture.componentRef.setInput('question', question);
    fixture.componentRef.setInput('index', 0);
    fixture.detectChanges();

    expect(fixture.componentInstance.question$()).toStrictEqual(question);

    expect(fixture.nativeElement.textContent).toContain(baseVowel.name);
  });

  it('renders sound prompt, shows logo when available, and emits play', () => {
    const playSpy = vi.fn();

    const question = makeQuestion(
      QuestionElement.Sound,
      {
        sounds: [
          {
            author: 'jill_house',
            logoUrl: '/sounds/ipa/logo.png',
            sourceId: 'ipa',
            url: '/sounds/ipa/jill_house/0069.mp3',
            voiceId: 'jill_house',
          },
        ],
      } as Partial<VowelModel>,
      { soundIndex: 0 },
    );
    fixture.componentRef.setInput('question', question);
    fixture.componentRef.setInput('index', 0);
    fixture.detectChanges();

    expect(fixture.componentInstance.question$()).toStrictEqual(question);

    fixture.componentInstance.nextSound$.subscribe(playSpy);

    // Get the skip-forward button (second button - first is play)
    const buttons = fixture.debugElement.queryAll(By.css('button'));

    expect(buttons.length).toBeGreaterThan(1);

    const nextButton = buttons[1];

    expect(nextButton).toBeDefined();

    nextButton.nativeElement.click();

    expect(playSpy).toHaveBeenCalledTimes(1);

    const img = fixture.debugElement.query(By.css('img'));

    expect(img).toBeDefined();
    expect(fixture.nativeElement.textContent).toContain('jill_house');
  });

  it('renders ERROR block when no sounds array for Sound question', () => {
    const question = makeQuestion(QuestionElement.Sound);
    fixture.componentRef.setInput('question', question);
    fixture.componentRef.setInput('index', 0);
    fixture.detectChanges();

    expect(fixture.componentInstance.question$()).toStrictEqual(question);

    expect(fixture.nativeElement.textContent).toContain('ERROR');
  });

  it('renders ERROR block for unknown question type', () => {
    const question = makeQuestion(999 as unknown as QuestionElement);
    fixture.componentRef.setInput('question', question);
    fixture.componentRef.setInput('index', 0);
    fixture.detectChanges();

    expect(fixture.componentInstance.question$()).toStrictEqual(question);

    expect(fixture.nativeElement.textContent).toContain('ERROR');
  });
});
