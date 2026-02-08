import type { MatRadioChange } from '@angular/material/radio';
import type { Option, Question, VowelId } from '@app/models';

import { KeyValuePipe, NgClass } from '@angular/common';
import { Component as component, input, output } from '@angular/core';
import { MatRadioModule } from '@angular/material/radio';
import { QuestionElement } from '@app/models';
import { logSignals } from '@app/utils';
import { NgIconComponent } from '@ng-icons/core';

import { SoundPlayerComponent } from '../sound-player';

@component({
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
@logSignals()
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

  protected onSelectAnswer(event: MatRadioChange): void {
    this.selectAnswer$.emit(event);
  }
}
