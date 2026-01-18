import { PercentPipe } from '@angular/common';
import { Component, computed, inject, Input, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChartSpline } from '@ng-icons/lucide';
import { ChartComponent } from '../chart/chart.component';
import { IMovingAverage } from '../models/imoving-average';
import { IQuizID } from '../models/iquiz';
import { IStatistics } from '../models/istatistics';
import { IVowelID } from '../models/ivowel';
import { QuizService } from '../services/quiz.service';
import { StatBadgesComponent } from '../shared/stat-badges/stat-badges.component';
import { LogSignals } from '../utils/log-signals';
import { allVectors } from '../all-vectors';

@LogSignals()
@Component({
  selector: 'app-quiz-home',
  templateUrl: './quiz-home.component.html',
  styleUrls: ['./quiz-home.component.scss'],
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
  viewProviders: [provideIcons({ lucideChartSpline })],
})
export class QuizHomeComponent {
  protected readonly allAnsweredQuestions$ = toSignal(
    inject(QuizService).allAnsweredQuestions$,
  );

  protected readonly heatmapData$ = computed(() => {
    const questions = this.allAnsweredQuestions$();
    if (!questions) {
      return undefined;
    }

    const correctCounts: Record<string, { total: number; correct: number }> =
      {};

    for (const q of questions) {
      const vid = q.correct.id;
      if (!correctCounts[vid]) {
        correctCounts[vid] = { total: 0, correct: 0 };
      }
      correctCounts[vid].total++;
      if (q.correct.id === q.chosen.id) {
        correctCounts[vid].correct++;
      }
    }

    const heatmap: Record<string, number> = {};
    for (const vid in correctCounts) {
      const data = correctCounts[vid];
      heatmap[vid] = data.correct / data.total;
    }

    return heatmap as Record<IVowelID, number>;
  });

  protected readonly confusionData$ = computed(() => {
    const questions = this.allAnsweredQuestions$();
    if (!questions) {
      return undefined;
    }

    const confusions: Record<string, number> = {};

    for (const q of questions) {
      if (q.correct.id !== q.chosen.id) {
        const key = `${q.correct.id}|${q.chosen.id}`;
        confusions[key] = (confusions[key] || 0) + 1;
      }
    }

    return Object.entries(confusions).map(([key, count]) => {
      const [from, to] = key.split('|') as [IVowelID, IVowelID];
      return { from, to, count };
    });
  });
  private readonly quizService = inject(QuizService);

  private readonly _statsBySession$: Signal<IStatistics[] | undefined> =
    toSignal(this.quizService.statsBySession$);
  public get statsBySession$(): Signal<IStatistics[] | undefined> {
    return this._statsBySession$;
  }

  private readonly _movingAverages$: Signal<IMovingAverage[] | undefined> =
    toSignal(this.quizService.movingAverages$);
  public get movingAverages$(): Signal<IMovingAverage[] | undefined> {
    return this._movingAverages$;
  }

  private readonly _totalStats$: Signal<IStatistics | undefined> = toSignal(
    this.quizService.totalStats$,
  );

  public get totalStats$(): Signal<IStatistics | undefined> {
    return this._totalStats$;
  }

  private _quizId: IQuizID | undefined;

  @Input()
  public set id(quizId: IQuizID) {
    this._quizId = quizId;
  }
  private readonly router = inject(Router);

  public practice(): void {
    if (this._quizId) {
      this.quizService.practiceOpened(this._quizId);
      void this.router.navigate(['quiz/' + this._quizId]);
    }
  }
}
