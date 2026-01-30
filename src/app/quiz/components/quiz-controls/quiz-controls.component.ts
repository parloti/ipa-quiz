import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { LogSignals } from 'src/app/utils/log-signals';

import type { VowelId } from '../../../models/vowel';

@Component({
  imports: [MatButtonModule],
  selector: 'app-quiz-controls',
  templateUrl: './quiz-controls.component.html',
})
@LogSignals()
export class QuizControlsComponent {
  /* v8 ignore next -- @preserve */
  public readonly answered$ = input.required<boolean>({ alias: 'answered' });

  /* v8 ignore next -- @preserve */
  public readonly finished$ = input.required<boolean>({ alias: 'finished' });

  /* v8 ignore next -- @preserve */
  public readonly index$ = input.required<number>({ alias: 'index' });

  public readonly newSession$ = output({ alias: 'newSession' });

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

  public readonly verify$ = output({ alias: 'verify' });

  protected readonly hasSelectedAnswer$ = computed(
    () => this.selectedAnswer$() !== undefined,
  );

  protected readonly isAnswered$ = computed(() => this.answered$());

  protected readonly isFinished$ = computed(() => this.finished$());

  protected readonly isFirstQuestion$ = computed(() => this.index$() === 0);

  protected readonly isLastQuestion$ = computed(
    () => this.index$() === this.questionsLength$() - 1,
  );

  protected readonly isNextDisabled$ = computed(
    () => !this.isAnswered$() || this.isLastQuestion$(),
  );

  protected readonly isVerifyDisabled$ = computed(
    () => !this.hasSelectedAnswer$() || this.isAnswered$(),
  );

  protected onNewSession(): void {
    this.newSession$.emit();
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
}
