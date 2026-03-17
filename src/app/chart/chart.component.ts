import { NgClass } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

import type { Question, VowelId, VowelModel } from '../models';
import type { ChartDimensions, GridLine, VowelNode } from './chart.helpers';

import { VowelModel as VowelModelClass } from '../models';
import { QuizzesStore } from '../state';
import { vowels } from '../vowels';
import {
  buildConfusionVector,
  computeChartCoords,
  CONSTRICTIONS,
  findBestMatchIndex,
  PADDING,
  PLACEMENTS,
} from './chart.helpers';

@Component({
  imports: [NgClass, MatTooltipModule],
  selector: 'app-chart',
  styleUrl: './chart.component.scss',
  templateUrl: './chart.component.html',
})
class ChartComponent {
  /* v8 ignore next -- @preserve */
  public readonly answered$ = input<boolean | undefined>(void 0, {
    alias: 'answered',
  });

  public readonly confusionData$ = input<
    undefined | { count: number; from: VowelId; to: VowelId }[]
  >(void 0, { alias: 'confusionData' });

  public readonly heatmapData$ = input<Record<VowelId, number> | undefined>(
    void 0,
    { alias: 'heatmapData' },
  );

  public readonly question$ = input<Question | undefined>(void 0, {
    alias: 'question',
  });

  /* v8 ignore next -- @preserve */
  public readonly selectedAnswer$ = input<undefined | VowelId>(void 0, {
    alias: 'selectedAnswer',
  });

  public readonly showAll$ = input<boolean | undefined>(void 0, {
    alias: 'showAll',
  });

  protected readonly svgHeight = 400;

  protected readonly svgWidth = 600;

  /**
   * Quiz vowel IDs from the current quiz.
   */
  private readonly currentQuizVowelIds$ =
    inject(QuizzesStore).currentQuizVowelIds;

  // eslint-disable-next-line unicorn/consistent-function-scoping -- computed callbacks require class scope
  protected readonly vowelNodes = computed(() => {
    const quizVowelIds = this.currentQuizVowelIds$();

    const allVowels = Object.values(vowels).map(
      vowel => new VowelModelClass(vowel),
    );
    const vowelList =
      quizVowelIds === void 0
        ? allVowels
        : allVowels.filter(vowel => quizVowelIds.includes(vowel.id));

    return vowelList.map(vowel => this.calculateVowelPosition(vowel));
  });

  // eslint-disable-next-line unicorn/consistent-function-scoping -- computed callbacks require class scope
  protected readonly confusionVectors = computed(() => {
    const data = this.confusionData$();
    if (data === void 0) {
      return [];
    }
    const nodes = this.vowelNodes();
    const nodeMap = new Map(nodes.map(node => [node.vowel.id, node]));

    return data
      .map(entry =>
        buildConfusionVector(entry, nodeMap, {
          svgHeight: this.svgHeight,
          svgWidth: this.svgWidth,
        }),
      )
      .filter(item => item !== void 0);
  });

  protected readonly gridLines: GridLine[] = this.calculateGridLines();

  // eslint-disable-next-line @typescript-eslint/class-methods-use-this -- Called from template
  protected getHeatmapColor(score: number | undefined): string {
    if (score === void 0) {
      return '#e0e0e0';
    }
    /*
     * Score 0.0 (Red) -> 0.5 (Yellow) -> 1.0 (Green)
     * Simple HSL: Green is 120, Red is 0.
     */
    const hue = Math.max(0, Math.min(120, score * 120));
    return `hsl(${hue}, 70%, 80%)`;
  }

  private calculateGridLines(): GridLine[] {
    return [
      ...this.calculateHorizontalGridLines(),
      ...this.calculateVerticalGridLines(),
    ];
  }

  private calculateHorizontalGridLines(): GridLine[] {
    const dimensions = this.getChartDimensions();

    return CONSTRICTIONS.map((label, index) => {
      const ratio = index / (CONSTRICTIONS.length - 1);
      const yPos =
        dimensions.topY + ratio * (dimensions.bottomY - dimensions.topY);
      const currentWidth =
        dimensions.topWidth -
        (dimensions.topWidth - dimensions.bottomWidth) * ratio;

      return {
        label,
        type: 'horizontal' as const,
        x1: dimensions.topRightX - currentWidth,
        x2: dimensions.topRightX,
        y1: yPos,
        y2: yPos,
      };
    });
  }

  private calculateVerticalGridLines(): GridLine[] {
    const dimensions = this.getChartDimensions();

    return PLACEMENTS.map((label, index) => {
      const ratio = index / (PLACEMENTS.length - 1);
      const x1 =
        dimensions.topLeftX +
        ratio * (dimensions.topRightX - dimensions.topLeftX);
      const bottomLeftX = dimensions.topRightX - dimensions.bottomWidth;
      const x2 = bottomLeftX + ratio * (dimensions.topRightX - bottomLeftX);
      return {
        label,
        type: 'vertical' as const,
        x1,
        x2,
        y1: dimensions.topY,
        y2: dimensions.bottomY,
      };
    });
  }

  private calculateVowelPosition(vowel: VowelModel): VowelNode {
    const lowerName = vowel.name.toLowerCase();
    const isRounded =
      lowerName.includes('rounded') && !lowerName.includes('unrounded');

    const cIndex = findBestMatchIndex(lowerName, CONSTRICTIONS);
    const pIndex = findBestMatchIndex(lowerName, PLACEMENTS);

    if (cIndex === -1 || pIndex === -1) {
      // eslint-disable-next-line id-length -- x/y are standard coordinate names
      return { isRounded, vowel, x: 0, y: 0 };
    }

    const coords = computeChartCoords({
      cIndex,
      dimensions: this.getChartDimensions(),
      isRounded,
      pIndex,
    });
    return { isRounded, vowel, ...coords };
  }

  private getChartDimensions(): ChartDimensions {
    const topY = PADDING;
    const bottomY = this.svgHeight - PADDING;
    const paddingX = PADDING + 50;
    const topRightX = this.svgWidth - paddingX;
    const topLeftX = paddingX;

    const topWidth = topRightX - topLeftX;
    const bottomWidth = topWidth * 0.55;

    return {
      bottomWidth,
      bottomY,
      paddingX,
      topLeftX,
      topRightX,
      topWidth,
      topY,
    };
  }
}

export { ChartComponent };
export type { VowelNode } from './chart.helpers';
