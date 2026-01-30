import { LowerCasePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { LogSignals } from 'src/app/utils/log-signals';

import type { Question } from '../../../models/question';
import type { VowelModel } from '../../../models/vowel';

import { QuestionElement } from '../../../models/question-element';
import { SoundPlayerComponent } from '../sound-player/sound-player.component';

@Component({
  imports: [LowerCasePipe, SoundPlayerComponent],
  selector: 'app-quiz-prompt',
  templateUrl: './quiz-prompt.component.html',
})
@LogSignals()
export class QuizPromptComponent {
  public readonly index$ = input.required<number>({ alias: 'index' });

  public readonly nextSound$ = output<VowelModel>({ alias: 'nextSound' });

  /* v8 ignore next -- @preserve */
  public readonly question$ = input.required<Question>({ alias: 'question' });

  protected readonly isLetterQuestion$ = computed(
    () => this.question$().type === QuestionElement.Letter,
  );

  protected readonly isNameQuestion$ = computed(
    () => this.question$().type === QuestionElement.Name,
  );

  protected readonly isSoundQuestion$ = computed(
    () => this.question$().type === QuestionElement.Sound,
  );

  protected readonly symbolNames$ = computed(() =>
    this.question$()
      .vowel.symbols.map(s => s.name)
      .join(', '),
  );

  protected onNextSound(vowel: VowelModel): void {
    this.nextSound$.emit(vowel);
  }
}
