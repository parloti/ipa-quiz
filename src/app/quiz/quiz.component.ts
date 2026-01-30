import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideIcons } from '@ng-icons/core';
import {
  lucideAlertTriangle,
  lucideCirclePlay,
  lucideSkipForward,
} from '@ng-icons/lucide';
import { map } from 'rxjs';

import type { Option } from '../models/option';
import type { VowelId, VowelModel } from '../models/vowel';

import { ChartComponent } from '../chart/chart.component';
import { QuizService } from '../services/quiz.service';
import { QuizzesFacade } from '../state';
import { transcriptions } from '../transcriptions';
import { LogSignals } from '../utils/log-signals';
import { QuizControlsComponent } from './components/quiz-controls/quiz-controls.component';
import { QuizOptionsComponent } from './components/quiz-options/quiz-options.component';
import { QuizPromptComponent } from './components/quiz-prompt/quiz-prompt.component';

@Component({
  imports: [
    QuizPromptComponent,
    QuizOptionsComponent,
    QuizControlsComponent,
    ChartComponent,
    MatTooltipModule,
    MatDividerModule,
  ],
  selector: 'app-quiz',
  styleUrl: './quiz.component.scss',
  templateUrl: './quiz.component.html',
  viewProviders: [
    provideIcons({ lucideAlertTriangle, lucideCirclePlay, lucideSkipForward }),
  ],
})
@LogSignals()
export class QuizComponent {
  protected readonly answered$ = ((
    answered$ = toSignal(inject(QuizService).answered$),
  ) => computed(() => answered$() ?? false))();

  protected readonly examplesByLangs$ = ((
    symbol$ = toSignal(
      inject(QuizService).question$.pipe(
        map(question => question?.vowel?.letter),
      ),
    ),
  ) =>
    computed(() => {
      const symbol = symbol$();

      return Object.entries(transcriptions)
        .map(([code, repo]) => {
          const entry = repo.find(e => e.symbol === symbol);
          const examples = entry?.examples
            ?.slice()
            .sort(() => Math.random() - 0.5);
          const cc = code.split('-').pop() || code;
          return {
            cc: cc.toLowerCase(),
            code,
            examples,
            title: examples
              ?.map(({ transcription, word }) => `${word} ${transcription}`)
              .join('\n'),
          };
        })
        .filter(({ examples }) => (examples?.length ?? 0) > 0);
    }))();

  protected readonly finished$ = ((
    finished$ = toSignal(inject(QuizService).finished$),
  ) => computed(() => finished$() ?? false))();

  protected readonly index$ = toSignal(
    inject(QuizzesFacade).currentQuestionIndex$,
  );

  protected readonly openedQuiz$ = toSignal(inject(QuizService).openedQuiz$);

  protected readonly question$ = toSignal(inject(QuizService).question$);

  protected readonly questionsLength$ = toSignal(
    inject(QuizService).questionsLength$,
  );

  protected readonly selectedAnswer$ = toSignal(
    inject(QuizService).selectedAnswer$,
  );

  private readonly quizService = inject(QuizService);

  protected nextOptionSound(option: Option): void {
    this.quizService.nextOptionSound(option);
  }

  protected nextQuestionSound(vowel: VowelModel): void {
    this.quizService.nextQuestionSound(vowel);
  }

  protected onNewSession(): void {
    this.quizService.goToNewSession();
  }

  protected onNext(): void {
    this.quizService.next();
  }

  protected onPrevious(): void {
    this.quizService.previousQuestion();
  }

  protected onVerify(): void {
    this.quizService.answerCurrent();
  }

  protected selectAnswer(selectedAnswer: VowelId) {
    this.quizService.selectAnswer(selectedAnswer);
  }
}
