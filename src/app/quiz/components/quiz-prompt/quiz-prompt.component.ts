import type {
  PhonemeSound,
  Question,
  VowelEntity,
  VowelModel,
} from '@app/models';

import { LowerCasePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { QuestionElement } from '@app/models';

import { SoundPlayerComponent } from '../sound-player';

@Component({
  imports: [LowerCasePipe, SoundPlayerComponent],
  selector: 'app-quiz-prompt',
  templateUrl: './quiz-prompt.component.html',
})
export class QuizPromptComponent {
  public readonly index$ = input.required<number>({ alias: 'index' });

  public readonly nextSound$ = output<VowelEntity | VowelModel>({
    alias: 'nextSound',
  });

  /* v8 ignore next -- @preserve */
  public readonly question$ = input.required<Question>({ alias: 'question' });

  protected readonly isLetterQuestion$ = computed(
    this.computeIsLetterQuestion.bind(this),
  );

  protected readonly isNameQuestion$ = computed(
    this.computeIsNameQuestion.bind(this),
  );

  protected readonly isSoundQuestion$ = computed(
    this.computeIsSoundQuestion.bind(this),
  );

  protected readonly questionSound$ = computed(
    this.computeQuestionSound.bind(this),
  );

  protected readonly symbolNames$ = computed(
    this.computeSymbolNames.bind(this),
  );

  protected onNextSound(vowel: VowelEntity | VowelModel): void {
    this.nextSound$.emit(vowel);
  }

  private computeIsLetterQuestion(): boolean {
    return this.question$().type === QuestionElement.Letter;
  }

  private computeIsNameQuestion(): boolean {
    return this.question$().type === QuestionElement.Name;
  }

  private computeIsSoundQuestion(): boolean {
    return this.question$().type === QuestionElement.Sound;
  }

  private computeQuestionSound(): PhonemeSound | undefined {
    const { soundIndex, vowel } = this.question$();

    if (soundIndex === void 0) {
      return void 0;
    }

    return vowel.sounds?.[soundIndex];
  }

  private computeSymbolNames(): string {
    return this.question$()
      .vowel.symbols.map(symbol => symbol.name)
      .join(', ');
  }
}
