import type { MatRadioChange } from '@angular/material/radio';

import { KeyValuePipe, NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatRadioModule } from '@angular/material/radio';
import { NgIconComponent } from '@ng-icons/core';
import { LogSignals } from 'src/app/utils/log-signals';

import type { Option } from '../../../models/option';
import type { Question } from '../../../models/question';
import type { VowelId } from '../../../models/vowel';

import { QuestionElement } from '../../../models/question-element';
import { SoundPlayerComponent } from '../sound-player/sound-player.component';

@Component({
  imports: [
    MatRadioModule,
    NgClass,
    NgIconComponent,
    KeyValuePipe,
    SoundPlayerComponent,
  ],
  selector: 'app-quiz-options',
  styleUrls: ['./quiz-options.component.scss'],
  templateUrl: './quiz-options.component.html',
})
@LogSignals()
export class QuizOptionsComponent {
  /* v8 ignore next -- @preserve */
  public readonly answered$ = input.required<boolean>({ alias: 'answered' });

  public readonly correctOptionId$ = input.required<VowelId>({
    alias: 'correctOptionId',
  });

  public readonly nextSound$ = output<{ option: Option }>({
    alias: 'nextSound',
  });

  /* v8 ignore next -- @preserve */
  public readonly options$ = input.required<Question['options']>({
    alias: 'options',
  });

  public readonly questionElement = QuestionElement;

  public readonly selectAnswer$ = output<MatRadioChange>({
    alias: 'selectAnswer',
  });

  /* v8 ignore next -- @preserve */
  public readonly selectedAnswer$ = input.required<undefined | VowelId>({
    alias: 'selectedAnswer',
  });

  protected onNextSound(option: Option): void {
    this.nextSound$.emit({ option });
  }

  protected onSelectAnswer(evt: MatRadioChange): void {
    this.selectAnswer$.emit(evt);
  }
}
