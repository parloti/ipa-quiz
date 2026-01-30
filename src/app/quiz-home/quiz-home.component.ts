import type { Signal } from '@angular/core';

import { PercentPipe } from '@angular/common';
import { Component, computed, inject, Input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChartSpline } from '@ng-icons/lucide';

import type { IMovingAverage } from '../models/imoving-average';
import type { IStatistics } from '../models/istatistics';
import type { QuizId } from '../models/quiz';
import type { VowelId } from '../models/vowel';

import { ChartComponent } from '../chart/chart.component';
import { QuizService } from '../services/quiz.service';
import { StatBadgesComponent } from '../shared/stat-badges/stat-badges.component';
import { LogSignals } from '../utils/log-signals';

@Component({
  imports: [
    MatBadgeModule,
    MatTooltipModule,
    MatButtonModule,
    PercentPipe,
    MatCardModule,
    NgIcon,
    StatBadgesComponent,
    MatDividerModule,
    ChartComponent,
  ],
  selector: 'app-quiz-home',
  styleUrls: ['./quiz-home.component.scss'],
  templateUrl: './quiz-home.component.html',
  viewProviders: [provideIcons({ lucideChartSpline })],
})
@LogSignals()
export class QuizHomeComponent {
  @Input()
  public set id(quizId: QuizId) {
    this._quizId = quizId;
  }

  public get movingAverages$(): Signal<IMovingAverage[] | undefined> {
    return this._movingAverages$;
  }

  public get quizId(): QuizId | undefined {
    return this._quizId;
  }

  public get statsBySession$(): Signal<IStatistics[] | undefined> {
    return this._statsBySession$;
  }

  public get totalStats$(): Signal<IStatistics | undefined> {
    return this._totalStats$;
  }

  protected readonly allAnsweredQuestions$ = toSignal(
    inject(QuizService).allAnsweredQuestions$,
  );

  protected readonly confusionData$ = computed(() => {
    const questions = this.allAnsweredQuestions$();
    if (!questions) {
      return undefined;
    }

    const confusions: Record<string, number> = {};

    for (const q of questions) {
      if (q.correct.id !== q.chosen.vowelId) {
        const key = `${q.correct.id}|${q.chosen.vowelId}`;
        confusions[key] = (confusions[key] || 0) + 1;
      }
    }

    return Object.entries(confusions).map(([key, count]) => {
      const [from, to] = key.split('|') as [VowelId, VowelId];
      return { count, from, to };
    });
  });

  protected readonly heatmapData$ = computed(() => {
    const questions = this.allAnsweredQuestions$();
    if (!questions) {
      return undefined;
    }

    const correctCounts: Record<string, { correct: number; total: number }> =
      {};

    for (const q of questions) {
      const vid = q.correct.id;
      if (!correctCounts[vid]) {
        correctCounts[vid] = { correct: 0, total: 0 };
      }
      correctCounts[vid].total++;
      if (q.correct.id === q.chosen.vowelId) {
        correctCounts[vid].correct++;
      }
    }

    const heatmap: Record<string, number> = {};
    for (const vid in correctCounts) {
      const data = correctCounts[vid];
      heatmap[vid] = data.correct / data.total;
    }

    return heatmap as Record<VowelId, number>;
  });

  private readonly quizService = inject(QuizService);

  private readonly _movingAverages$: Signal<IMovingAverage[] | undefined> =
    toSignal(this.quizService.movingAverages$);

  private _quizId: QuizId | undefined;

  private readonly _statsBySession$: Signal<IStatistics[] | undefined> =
    toSignal(this.quizService.statsBySession$);

  private readonly _totalStats$: Signal<IStatistics | undefined> = toSignal(
    this.quizService.totalStats$,
  );

  private readonly router = inject(Router);

  public practice(): void {
    if (this._quizId) {
      this.quizService.practiceOpened(this._quizId);
      void this.router.navigate([`quiz/${this._quizId}`]);
    }
  }
}
