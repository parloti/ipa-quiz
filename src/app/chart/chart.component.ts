import { NgClass } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';

import type { Question } from '../models/question';
import type { VowelId, VowelModel } from '../models/vowel';

import { QuizzesFacade } from '../state/features/quizzes';
import { LogSignals } from '../utils/log-signals';
import { vowels } from '../vowels';

export interface VowelNode {
  isRounded: boolean;
  vowel: VowelModel;
  x: number;
  y: number;
}

const CONSTRICTIONS = [
  'Close',
  'Near-close',
  'Close-mid',
  'Mid',
  'Open-mid',
  'Near-open',
  'Open',
];

const PLACEMENTS = ['Front', 'Near-front', 'Central', 'Near-back', 'Back'];

@Component({
  imports: [
    FormsModule,
    MatButtonModule,
    MatRadioModule,
    MatTooltipModule,
    NgClass,
    ReactiveFormsModule,
  ],
  selector: 'app-chart',
  styleUrl: './chart.component.scss',
  templateUrl: './chart.component.html',
})
@LogSignals()
export class ChartComponent {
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
   * Quiz vowel IDs from the current quiz (derived from router state via facade).
   */
  private readonly currentQuizVowelIds$ = toSignal(
    inject(QuizzesFacade).currentQuizVowelIds$,
  );

  protected readonly vowelNodes = computed(() => {
    const quizVowelIds = this.currentQuizVowelIds$();

    // Filter vowels to only those in the quiz, or show all if no quiz specified
    const vowelList = quizVowelIds
      ? Object.values(vowels).filter(v => quizVowelIds.includes(v.id))
      : Object.values(vowels);

    return vowelList.map(vowel => this.calculateVowelPosition(vowel));
  });

  protected readonly confusionVectors = computed(() => {
    const data = this.confusionData$();
    if (!data) {
      return [];
    }
    const nodes = this.vowelNodes();
    const nodeMap = new Map(nodes.map(n => [n.vowel.id, n]));

    return data
      .map(entry => {
        const start = nodeMap.get(entry.from);
        const end = nodeMap.get(entry.to);
        if (!start || !end) {
          return null;
        }

        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.sqrt(dx * dx + dy * dy);

        /**
         * Circle radius + padding to clear text.
         */
        const radius = 22;

        // Avoid division by zero if nodes are somehow on top of each other
        if (length < 1e-6) {
          return null;
        }

        const ux = dx / length;
        const uy = dy / length;

        /*
         * Calculate curvature
         * Center of the chart roughly
         */
        const cx = this.svgWidth / 2;
        const cy = this.svgHeight / 2;

        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;

        // Vector from mid to center
        const mcx = cx - midX;
        const mcy = cy - midY;

        // Perpendicular vector to the line
        let px = -uy;
        let py = ux;

        // Check direction: dot product with mid->center
        const dot = px * mcx + py * mcy;
        /*
         * If dot > 0, it points towards center. Flip it to point away.
         * We want convex hull behaviour mostly.
         */
        if (dot > 0) {
          px = -px;
          py = -py;
        }

        // Offset amount

        /**
         * Scale with length.
         */
        const offset = Math.min(60, length * 0.3);
        const cpX = midX + px * offset;
        const cpY = midY + py * offset;

        const x1 = start.x + ux * radius;
        const y1 = start.y + uy * radius;
        const x2 = end.x - ux * radius;
        const y2 = end.y - uy * radius;

        return {
          answer: entry.to,
          count: entry.count,
          d: `M ${x1} ${y1} Q ${cpX} ${cpY} ${x2} ${y2}`,
          questions: entry.from,
          strokeWidth: Math.min(10, 2 + entry.count), // simple scaling
        };
      })
      .filter(x => x !== null);
  });

  protected readonly gridLines = this.calculateGridLines();

  protected readonly padding = 60;

  protected getHeatmapColor(score: number | undefined): string {
    if (score === undefined) {
      return '#e0e0e0';
    } // Gray for untested
    /*
     * Green (High) -> Yellow -> Red (Low)
     * Score assumed 0 to 1? Or 0 to 100?
     * Let's assume 0.0 to 1.0 based on description (success rate)
     */

    /*
     * 0.0 (Red) -> 0.5 (Yellow) -> 1.0 (Green)
     * Simple HSL: Green is 120, Red is 0.
     */
    const hue = Math.max(0, Math.min(120, score * 120));
    return `hsl(${hue}, 70%, 80%)`;
  }

  private calculateGridLines() {
    return [
      ...this.calculateHorizontalConstrictionGridLines(),
      ...this.calculateVerticalPlacementGridLines(),
    ];
  }

  private calculateHorizontalConstrictionGridLines() {
    const { bottomWidth, bottomY, topRightX, topWidth, topY } =
      this.getChartDimensions();

    return CONSTRICTIONS.map((label, i) => {
      const ratio = i / (CONSTRICTIONS.length - 1);
      const y = topY + ratio * (bottomY - topY);
      const currentWidth = topWidth - (topWidth - bottomWidth) * ratio;
      const rightX = topRightX;
      const leftX = rightX - currentWidth;

      return {
        label,
        type: 'horizontal',
        x1: leftX,
        x2: rightX,
        y1: y,
        y2: y,
      };
    });
  }

  private calculateVerticalPlacementGridLines() {
    const { bottomWidth, bottomY, topLeftX, topRightX, topY } =
      this.getChartDimensions();

    return PLACEMENTS.map((label, i) => {
      const ratio = i / (PLACEMENTS.length - 1);
      const x1 = topLeftX + ratio * (topRightX - topLeftX);
      const bottomRightX = topRightX;
      const bottomLeftX = bottomRightX - bottomWidth;
      const x2 = bottomLeftX + ratio * (bottomRightX - bottomLeftX);
      return {
        label,
        type: 'vertical',
        x1,
        x2,
        y1: topY,
        y2: bottomY,
      };
    });
  }

  private calculateVowelPosition(vowel: VowelModel): VowelNode {
    const { name } = vowel;
    const lowerName = name.toLowerCase();
    const isRounded =
      lowerName.includes('rounded') && !lowerName.includes('unrounded');

    /*
     * Find Constriction Index
     * Select the match with the longest length to avoid partial matches (e.g. "Close" inside "Close-mid")
     */
    let cIndex = -1;
    let cMaxLen = -1;
    CONSTRICTIONS.forEach((c, idx) => {
      const lowerC = c.toLowerCase();
      if (lowerName.includes(lowerC)) {
        if (lowerC.length > cMaxLen) {
          cMaxLen = lowerC.length;
          cIndex = idx;
        }
      }
    });

    // Find Placement Index
    let pIndex = -1;
    let pMaxLen = -1;
    PLACEMENTS.forEach((p, idx) => {
      const lowerP = p.toLowerCase();
      if (lowerName.includes(lowerP)) {
        if (lowerP.length > pMaxLen) {
          pMaxLen = lowerP.length;
          pIndex = idx;
        }
      }
    });

    if (cIndex === -1 || pIndex === -1) {
      console.warn('Unknown position for vowel:', name);
      return { isRounded, vowel, x: 0, y: 0 };
    }

    const { bottomWidth, bottomY, topLeftX, topRightX, topWidth, topY } =
      this.getChartDimensions();

    const yRatio = cIndex / (CONSTRICTIONS.length - 1);
    const y = topY + yRatio * (bottomY - topY);

    /*
     * Trapezoid Logic:
     * We assume the chart is right-aligned-ish, getting narrower at the bottom.
     * Top Row Width: (topRightX - topLeftX)
     * Bottom Row Width: Let's say 50% of Top Row.
     * Alignment: Right edge is vertical?
     * Let's assume Right Edge is Vertical (x=topRightX)
     * Left edge slopes inwards from topLeftX to (topRightX - bottomWidth)
     */

    const currentWidth = topWidth - (topWidth - bottomWidth) * yRatio;

    // Right aligned
    const rightX = topRightX;
    const leftX = rightX - currentWidth;

    const xRatio = pIndex / (PLACEMENTS.length - 1);
    let x = leftX + xRatio * (rightX - leftX);

    /*
     * Offset for rounded/unrounded pairs
     * Unrounded left (-12), Rounded right (+12)
     * If it is 'Central', sometimes single.
     * But we can just verify if there is a pair?
     * Simpler: Determine if it's the "unrounded" or "rounded" variant of a position.
     * We can assume if 'unrounded' is present, shift left. If 'rounded' (and not unrounded), shift right.
     * Some vowels might be single?
     * Let's just Apply offset.
     */
    const offset = 14;
    /*
     * Special case: Central vowels and others might be singular?
     * Let's assume standard pairing spacing regardless.
     */
    if (isRounded) {
      x += offset;
    } else {
      x -= offset;
    }

    return { isRounded, vowel, x, y };
  }

  private getChartDimensions() {
    const topY = this.padding;
    const bottomY = this.svgHeight - this.padding;
    const paddingX = this.padding + 50;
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
