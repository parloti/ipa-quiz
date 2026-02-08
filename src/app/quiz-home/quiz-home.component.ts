import type { Signal } from '@angular/core';
import type { Question, QuizId, VowelId } from '@app/models';

import {
  Component as component,
  computed,
  inject,
  Input as input,
} from '@angular/core';
import { Router } from '@angular/router';
import { QuizService } from '@app/root';
import { logSignals } from '@app/utils';
import { provideIcons } from '@ng-icons/core';
import { lucideChartSpline } from '@ng-icons/lucide';

import { quizHomeImports } from './quiz-home.imports';

interface ConfusionDatum {
  count: number;
  from: VowelId;
  to: VowelId;
}

const buildCorrectCounts = (
  questions: Question[],
): Map<VowelId, { correct: number; total: number }> => {
  const correctCounts = new Map<VowelId, { correct: number; total: number }>();

  for (const question of questions) {
    const vowelId = question.correct.id;
    const current = correctCounts.get(vowelId) ?? { correct: 0, total: 0 };
    current.total += 1;
    if (question.correct.id === question.chosen.vowelId) {
      current.correct += 1;
    }
    correctCounts.set(vowelId, current);
  }

  return correctCounts;
};

const buildHeatmap = (
  correctCounts: Map<VowelId, { correct: number; total: number }>,
): Record<VowelId, number> => {
  const heatmap = {} as Record<VowelId, number>;
  for (const [vowelId, data] of correctCounts.entries()) {
    heatmap[vowelId] = data.correct / data.total;
  }

  return heatmap;
};

@component({
  imports: quizHomeImports,
  selector: 'app-quiz-home',
  styleUrls: ['./quiz-home.component.scss'],
  templateUrl: './quiz-home.component.html',
  viewProviders: [provideIcons({ lucideChartSpline })],
})
@logSignals()
export class QuizHomeComponent {
  private readonly quizService = inject(QuizService);

  private readonly router = inject(Router);

  private quizIdValue: QuizId | undefined;

  @input()
  public get id(): QuizId | undefined {
    return this.quizIdValue;
  }

  public set id(quizId: QuizId | undefined) {
    this.quizIdValue = quizId;
  }

  public readonly allAnsweredQuestions: Signal<Question[]> = this.quizService
    .allAnsweredQuestions as Signal<Question[]>;

  public readonly movingAverages = this.quizService.movingAverages;

  public readonly statsBySession = this.quizService.statsBySession;

  public readonly totalStats = this.quizService.totalStats;

  protected readonly confusionData = computed(
    this.computeConfusionData.bind(this),
  );

  protected readonly heatmapData = computed(this.computeHeatmapData.bind(this));

  public practice(): void {
    const quizId = this.quizIdValue;
    if (quizId === void 0) {
      return;
    }

    this.quizService.practiceOpened(quizId);
    void this.router.navigate([`quiz/${quizId}`]);
  }

  private computeConfusionData(): ConfusionDatum[] | undefined {
    const questions = this.allAnsweredQuestions();
    const confusions = new Map<string, number>();

    for (const question of questions) {
      if (question.correct.id !== question.chosen.vowelId) {
        const key = `${question.correct.id}|${question.chosen.vowelId}`;
        const current = confusions.get(key) ?? 0;
        confusions.set(key, current + 1);
      }
    }

    return [...confusions.entries()].map(([key, count]) => {
      const [from, to] = key.split('|') as [VowelId, VowelId];
      return { count, from, to };
    });
  }

  private computeHeatmapData(): Record<VowelId, number> | undefined {
    const questions = this.allAnsweredQuestions();
    const correctCounts = buildCorrectCounts(questions);

    return buildHeatmap(correctCounts);
  }
}
