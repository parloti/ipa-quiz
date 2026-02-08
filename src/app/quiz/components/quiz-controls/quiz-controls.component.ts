import type { VowelId } from '@app/models';

import { Component as component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { logSignals } from '@app/utils';

@component({
  imports: [MatButtonModule],
  selector: 'app-quiz-controls',
  templateUrl: './quiz-controls.component.html',
})
@logSignals()
export class QuizControlsComponent {
  /* v8 ignore next -- @preserve */
  public readonly answered$ = input.required<boolean>({ alias: 'answered' });

  /* v8 ignore next -- @preserve */
  public readonly finished$ = input.required<boolean>({ alias: 'finished' });

  /* v8 ignore next -- @preserve */
  public readonly index$ = input.required<number>({ alias: 'index' });

  public readonly next$ = output({ alias: 'next' });

  public readonly previous$ = output({ alias: 'previous' });

  /* v8 ignore next -- @preserve */
  public readonly questionsLength$ = input.required<number>({
    alias: 'questionsLength',
  });

  /* v8 ignore next -- @preserve */
  public readonly selectedAnswer$ = input.required<undefined | VowelId>({
    alias: 'selectedAnswer',
  });

  public readonly startSession$ = output({ alias: 'newSession' });

  public readonly verify$ = output({ alias: 'verify' });

  protected readonly hasSelectedAnswer$ = computed(
    this.computeHasSelectedAnswer.bind(this),
  );

  protected readonly isAnswered$ = computed(this.computeIsAnswered.bind(this));

  protected readonly isFinished$ = computed(this.computeIsFinished.bind(this));

  protected readonly isFirstQuestion$ = computed(
    this.computeIsFirstQuestion.bind(this),
  );

  protected readonly isLastQuestion$ = computed(
    this.computeIsLastQuestion.bind(this),
  );

  protected readonly isNextDisabled$ = computed(
    this.computeIsNextDisabled.bind(this),
  );

  protected readonly isVerifyDisabled$ = computed(
    this.computeIsVerifyDisabled.bind(this),
  );

  protected onNewSession(): void {
    this.startSession$.emit();
  }

  protected onNext(): void {
    this.next$.emit();
  }

  protected onPrevious(): void {
    this.previous$.emit();
  }

  protected onVerify(): void {
    this.verify$.emit();
  }

  private computeHasSelectedAnswer(): boolean {
    return this.selectedAnswer$() !== void 0;
  }

  private computeIsAnswered(): boolean {
    return this.answered$();
  }

  private computeIsFinished(): boolean {
    return this.finished$();
  }

  private computeIsFirstQuestion(): boolean {
    return this.index$() === 0;
  }

  private computeIsLastQuestion(): boolean {
    return this.index$() === this.questionsLength$() - 1;
  }

  private computeIsNextDisabled(): boolean {
    return !this.isAnswered$() || this.isLastQuestion$();
  }

  private computeIsVerifyDisabled(): boolean {
    return !this.hasSelectedAnswer$() || this.isAnswered$();
  }
}
