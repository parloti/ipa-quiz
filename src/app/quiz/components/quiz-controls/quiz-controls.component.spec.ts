import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { QuizControlsComponent } from './quiz-controls.component';

const getButtons = (
  fixture: ComponentFixture<QuizControlsComponent>,
): HTMLButtonElement[] => [
  ...(fixture.nativeElement as HTMLElement).querySelectorAll('button'),
];

const findButtonByLabel = (
  fixture: ComponentFixture<QuizControlsComponent>,
  label: string,
): HTMLButtonElement => {
  const button = getButtons(fixture).find(current =>
    current.textContent.includes(label),
  );
  if (button === void 0) {
    throw new Error(`Expected a button containing "${label}"`);
  }
  return button;
};

describe(QuizControlsComponent, () => {
  let component: QuizControlsComponent;
  let fixture: ComponentFixture<QuizControlsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizControlsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizControlsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('index', 0);
    fixture.componentRef.setInput('selectedAnswer', void 0);
    fixture.componentRef.setInput('answered', false);
    fixture.componentRef.setInput('finished', false);
    fixture.componentRef.setInput('questionsLength', 5);
    fixture.detectChanges();
  });

  it('renders Previous as disabled at start', () => {
    const previousButton = findButtonByLabel(fixture, 'Previous');

    expect(previousButton.disabled).toBe(true);
  });

  it('emits previous on click', () => {
    const spy = vi.fn();
    component.previous$.subscribe(spy);

    fixture.componentRef.setInput('index', 1);
    fixture.detectChanges();

    findButtonByLabel(fixture, 'Previous').click();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('emits verify when clicking Verify', () => {
    const verifySpy = vi.fn();
    component.verify$.subscribe(verifySpy);

    fixture.componentRef.setInput('selectedAnswer', 'vowel-1');
    fixture.detectChanges();

    findButtonByLabel(fixture, 'Verify').click();

    expect(verifySpy).toHaveBeenCalledTimes(1);
  });

  it('emits next when clicking Next', () => {
    const nextSpy = vi.fn();
    component.next$.subscribe(nextSpy);

    fixture.componentRef.setInput('selectedAnswer', 'vowel-1');
    fixture.componentRef.setInput('answered', true);
    fixture.detectChanges();

    findButtonByLabel(fixture, 'Next').click();

    expect(nextSpy).toHaveBeenCalledTimes(1);
  });

  it('emits new session when finished', () => {
    const sessionSpy = vi.fn();
    component.startSession$.subscribe(sessionSpy);

    fixture.componentRef.setInput('index', 4);
    fixture.componentRef.setInput('finished', true);
    fixture.detectChanges();

    findButtonByLabel(fixture, 'New Session').click();

    expect(sessionSpy).toHaveBeenCalledTimes(1);
  });
});
