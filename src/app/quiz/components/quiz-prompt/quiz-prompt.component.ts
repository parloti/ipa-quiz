import { LowerCasePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { LogSignals } from 'src/app/utils/log-signals';
import { Question } from '../../../models/question';
import { QuestionElement } from '../../../models/question-element';
import { Vowel } from '../../../models/vowel';
import { SoundPlayerComponent } from '../sound-player/sound-player.component';

@LogSignals()
@Component({
  selector: 'app-quiz-prompt',
  imports: [LowerCasePipe, SoundPlayerComponent],
  templateUrl: './quiz-prompt.component.html',
})
export class QuizPromptComponent {
  /* v8 ignore next -- @preserve */
  public readonly question$ = input.required<Question>({ alias: 'question' });
  public readonly index$ = input.required<number>({ alias: 'index' });

  public readonly nextSound$ = output<Vowel>({ alias: 'nextSound' });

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

  protected onNextSound(vowel: Vowel): void {
    this.nextSound$.emit(vowel);
  }
}
