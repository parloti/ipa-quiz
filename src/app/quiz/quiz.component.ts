import { Component, computed, inject } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideIcons } from '@ng-icons/core';
import {
  lucideAlertTriangle,
  lucideCirclePlay,
  lucideSkipForward,
} from '@ng-icons/lucide';

import type { Option } from '../models/option';
import type { VowelId, VowelModel } from '../models/vowel';

import { ChartComponent } from '../chart/chart.component';
import { QuizService } from '../services/quiz.service';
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
  private readonly quizService = inject(QuizService);

  protected readonly answered$ = computed(
    () => this.quizService.answered() ?? false,
  );

  protected readonly examplesByLangs$ = computed(() => {
    const symbol = this.quizService.question()?.vowel?.letter;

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
  });

  protected readonly finished$ = computed(
    () => this.quizService.finished() ?? false,
  );

  protected readonly index$ = this.quizService.currentQuestionIndex;

  protected readonly openedQuiz$ = this.quizService.openedQuiz;

  protected readonly question$ = this.quizService.question;

  protected readonly questionsLength$ = this.quizService.questionsLength;

  protected readonly selectedAnswer$ = this.quizService.selectedAnswer;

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
