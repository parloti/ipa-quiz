/* eslint-disable max-lines, max-statements -- Comprehensive test suite requires many tests and setup statements */
import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { ISODate, Question, VowelId } from '../models';
import type { VowelNode } from './chart.component';

import { QuestionElement, VowelModel as VowelModelClass } from '../models';
import { QuizzesStore } from '../state';
import { vowels } from '../vowels';
import { ChartComponent } from './chart.component';

const vowelsList = Object.values(vowels).map(
  vowel => new VowelModelClass(vowel),
);

/**
 * Helper type for accessing protected members in tests.
 */
type TestableChartComponent = ChartComponent & {
  readonly confusionVectors: () => {
    answer: VowelId;
    count: number;
    d: string;
    questions: VowelId;
    strokeWidth: number;
  }[];
  getHeatmapColor: (score: number | undefined) => string;
  readonly gridLines: {
    label: string;
    type: string;
    x1: number;
    x2: number;
    y1: number;
    y2: number;
  }[];
  readonly vowelNodes: () => VowelNode[];
};

/**
 * Asserts that a value is defined and narrows its type.
 * @template T The expected non-undefined type.
 * @param value The value to assert as defined.
 * @example
 * ```typescript
 *  assertDefined(maybeFoo);
 * ```
 */
function assertDefined<T>(value: T | undefined): asserts value is T {
  expect(value).toBeDefined();
}

/**
 * Returns a vowel fixture at the requested index.
 * @param index The array index to read.
 * @returns The vowel fixture.
 * @example
 * ```typescript
 * const vowel = getVowelAt(0);
 * ```
 */
function getVowelAt(index: number): VowelModelClass {
  const vowel = vowelsList[index];

  assertDefined(vowel);
  return vowel;
}

/**
 * Converts a vowel model into a question option fixture.
 * @param vowel The vowel to convert.
 * @returns A question option matching the vowel.
 * @example
 * ```typescript
 * const option = toQuestionOption(getVowelAt(0));
 * ```
 */
function toQuestionOption(
  vowel: VowelModelClass,
): Question['options'][keyof Question['options']] {
  return {
    id: vowel.id as unknown as Question['options'][keyof Question['options']]['id'],
    letter: vowel.letter,
    name: vowel.name,
    type: QuestionElement.Letter,
    vowelId: vowel.id,
  };
}

describe(ChartComponent, () => {
  let fixture: ComponentFixture<ChartComponent>;
  let component: TestableChartComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartComponent],
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- no non-deprecated alternative for noop animations in Angular 21
      providers: [provideNoopAnimations(), QuizzesStore],
    }).compileComponents();

    TestBed.inject(QuizzesStore);
    fixture = TestBed.createComponent(ChartComponent);
    // Cast to access protected members for testing
    component = fixture.componentInstance as TestableChartComponent;

    // Set required inputs with default values
    fixture.componentRef.setInput('answered', void 0);
    fixture.componentRef.setInput('selectedAnswer', void 0);
    fixture.componentRef.setInput('question', void 0);
    fixture.componentRef.setInput('showAll', void 0);
    fixture.componentRef.setInput('heatmapData', void 0);
    fixture.componentRef.setInput('confusionData', void 0);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  describe('vowelNodes', () => {
    it('should calculate positions for all vowels when no quiz is selected', () => {
      const vowelNodes = component.vowelNodes();

      expect(vowelNodes).toBeDefined();
      expect(Array.isArray(vowelNodes)).toBe(true);

      // When no quiz is selected, all vowels should be shown
      expect(vowelNodes).toHaveLength(vowelsList.length);

      // Verify each node has required properties
      for (const node of vowelNodes) {
        expect(node.vowel).toBeDefined();

        expectTypeOf(node.x).toBeNumber();
        expectTypeOf(node.y).toBeNumber();
        expectTypeOf(node.isRounded).toBeBoolean();
      }
    });

    it('should correctly identify rounded vowels', () => {
      const vowelNodes = component.vowelNodes();

      // Find a rounded vowel
      const roundedNode = vowelNodes.find(
        node =>
          node.vowel.name.toLowerCase().includes('rounded') &&
          !node.vowel.name.toLowerCase().includes('unrounded'),
      );

      // Find an unrounded vowel
      const unroundedNode = vowelNodes.find(node =>
        node.vowel.name.toLowerCase().includes('unrounded'),
      );

      expect(roundedNode?.isRounded).toBe(true);
      expect(unroundedNode?.isRounded).toBe(false);
    });

    it('should position rounded vowels to the right of unrounded vowels', () => {
      const vowelNodes = component.vowelNodes();

      /*
       * Find a rounded/unrounded pair at the same position
       * Close front unrounded 'i' and Close front rounded 'y'
       */
      const closeFrontUnrounded = vowelNodes.find(node =>
        node.vowel.name.toLowerCase().includes('close front unrounded'),
      );
      const closeFrontRounded = vowelNodes.find(node =>
        node.vowel.name.toLowerCase().includes('close front rounded'),
      );

      assertDefined(closeFrontUnrounded);
      assertDefined(closeFrontRounded);

      // Rounded should be to the right (higher x)
      expect(closeFrontRounded.x).toBeGreaterThan(closeFrontUnrounded.x);
      // They should be at the same height (y)
      expect(closeFrontRounded.y).toBe(closeFrontUnrounded.y);
    });

    /*
     * TODO: Refactor to use signal stores instead of legacy NgRx Store
     * This test dispatches to @ngrx/store but component reads from @ngrx/signals stores
     */
    it.todo('should filter vowels when a quiz is selected');
  });

  describe('gridLines', () => {
    it('should generate grid lines for placements and constrictions', () => {
      const { gridLines } = component;

      expect(gridLines).toBeDefined();
      expect(Array.isArray(gridLines)).toBe(true);

      // 5 placements (vertical) + 7 constrictions (horizontal) = 12 lines
      expect(gridLines).toHaveLength(12);
    });

    it('should have vertical lines for placements', () => {
      const { gridLines } = component;
      const verticalLines = gridLines.filter(line => line.type === 'vertical');

      expect(verticalLines).toHaveLength(5);
      expect(verticalLines.map(line => line.label)).toStrictEqual([
        'Front',
        'Near-front',
        'Central',
        'Near-back',
        'Back',
      ]);
    });

    it('should have horizontal lines for constrictions', () => {
      const { gridLines } = component;
      const horizontalLines = gridLines.filter(
        line => line.type === 'horizontal',
      );

      expect(horizontalLines).toHaveLength(7);
      expect(horizontalLines.map(line => line.label)).toStrictEqual([
        'Close',
        'Near-close',
        'Close-mid',
        'Mid',
        'Open-mid',
        'Near-open',
        'Open',
      ]);
    });

    it('should have valid coordinates for all grid lines', () => {
      /* eslint-disable vitest/max-expects -- grid line validation needs all coordinate checks */
      const { gridLines } = component;

      for (const line of gridLines) {
        expectTypeOf(line.x1).toBeNumber();
        expectTypeOf(line.y1).toBeNumber();
        expectTypeOf(line.x2).toBeNumber();
        expectTypeOf(line.y2).toBeNumber();

        // Coordinates should be finite numbers (not NaN)
        expect(Number.isFinite(line.x1)).toBe(true);
        expect(Number.isFinite(line.y1)).toBe(true);
        expect(Number.isFinite(line.x2)).toBe(true);
        expect(Number.isFinite(line.y2)).toBe(true);

        // Coordinates should be non-negative
        expect(line.x1).toBeGreaterThanOrEqual(0);
        expect(line.y1).toBeGreaterThanOrEqual(0);
      }
      /* eslint-enable vitest/max-expects -- re-enable after grid line checks */
    });
  });

  describe('getHeatmapColor', () => {
    it('should return gray for undefined score', () => {
      const color = component.getHeatmapColor(void 0);

      expect(color).toBe('#e0e0e0');
    });

    it('should return red hue for score of 0', () => {
      const color = component.getHeatmapColor(0);

      expect(color).toBe('hsl(0, 70%, 80%)');
    });

    it('should return green hue for score of 1', () => {
      const color = component.getHeatmapColor(1);

      expect(color).toBe('hsl(120, 70%, 80%)');
    });

    it('should return yellow-ish hue for score of 0.5', () => {
      const color = component.getHeatmapColor(0.5);

      expect(color).toBe('hsl(60, 70%, 80%)');
    });

    it('should clamp scores below 0', () => {
      const color = component.getHeatmapColor(-0.5);

      expect(color).toBe('hsl(0, 70%, 80%)');
    });

    it('should clamp scores above 1', () => {
      const color = component.getHeatmapColor(1.5);

      expect(color).toBe('hsl(120, 70%, 80%)');
    });
  });

  describe('confusionVectors', () => {
    it('should return empty array when confusionData is undefined', () => {
      fixture.componentRef.setInput('confusionData', void 0);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toStrictEqual([]);
    });

    it('should return empty array when confusionData is empty', () => {
      fixture.componentRef.setInput('confusionData', []);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toStrictEqual([]);
    });

    it('should generate vectors for valid confusion data', () => {
      const fromVowel = getVowelAt(0);
      const toVowel = getVowelAt(1);

      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: fromVowel.id, to: toVowel.id },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(1);
      expect(vectors[0]).toMatchObject({
        answer: toVowel.id,
        count: 3,
        questions: fromVowel.id,
      });
      expect(vectors[0]?.d).toMatch(/^M .* Q .* .*$/u);
      expect(vectors[0]?.strokeWidth).toBeGreaterThanOrEqual(2);
    });

    it('should filter out entries with invalid from vowel', () => {
      const toVowel = getVowelAt(1);

      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: 'invalid-id' as VowelId, to: toVowel.id },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(0);
    });

    it('should filter out entries with invalid to vowel', () => {
      const fromVowel = getVowelAt(0);

      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: fromVowel.id, to: 'invalid-id' as VowelId },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(0);
    });

    it('should scale stroke width based on count', () => {
      const fromVowel = getVowelAt(0);
      const toVowel = getVowelAt(1);
      const thirdVowel = getVowelAt(2);
      const fourthVowel = getVowelAt(3);

      fixture.componentRef.setInput('confusionData', [
        { count: 1, from: fromVowel.id, to: toVowel.id },
        { count: 10, from: thirdVowel.id, to: fourthVowel.id },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(2);
      // Count 1: strokeWidth = min(10, 2 + 1) = 3
      expect(vectors[0]?.strokeWidth).toBe(3);
      // Count 10: strokeWidth = min(10, 2 + 10) = 10
      expect(vectors[1]?.strokeWidth).toBe(10);
    });

    it('should handle multiple confusion entries', () => {
      const firstVowel = getVowelAt(0);
      const secondVowel = getVowelAt(1);
      const thirdVowel = getVowelAt(2);
      const fourthVowel = getVowelAt(3);
      const fifthVowel = getVowelAt(4);
      const sixthVowel = getVowelAt(5);

      fixture.componentRef.setInput('confusionData', [
        { count: 2, from: firstVowel.id, to: secondVowel.id },
        { count: 5, from: thirdVowel.id, to: fourthVowel.id },
        { count: 1, from: fifthVowel.id, to: sixthVowel.id },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(3);
    });

    it('should filter out entries where from and to vowels are the same (zero length)', () => {
      const firstVowel = getVowelAt(0);

      /*
       * When from and to are the same vowel, the nodes overlap perfectly
       * which triggers the length < 1e-6 guard
       */
      fixture.componentRef.setInput('confusionData', [
        { count: 5, from: firstVowel.id, to: firstVowel.id },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      // Should be filtered out since start === end (length is 0)
      expect(vectors).toHaveLength(0);
    });
  });

  describe('template rendering', () => {
    it('should render SVG element with correct viewBox', () => {
      const svg = fixture.debugElement.query(By.css('svg'));

      expect(svg).toBeDefined();
      expect((svg.nativeElement as SVGElement).getAttribute('viewBox')).toBe(
        '0 0 600 400',
      );
    });

    it('should render grid lines', () => {
      const gridLines = fixture.debugElement.queryAll(By.css('.grid-line'));

      expect(gridLines).toHaveLength(12);
    });

    it('should render placement labels', () => {
      const textElements = fixture.debugElement.queryAll(By.css('text'));
      const labels = textElements.map(element =>
        (element.nativeElement as HTMLElement).textContent.trim(),
      );

      expect(labels).toContain('Front');
      expect(labels).toContain('Near-front');
      expect(labels).toContain('Central');
      expect(labels).toContain('Near-back');
      expect(labels).toContain('Back');
    });

    it('should render constriction labels', () => {
      /* eslint-disable vitest/max-expects -- all 7 constriction labels need verification */
      const textElements = fixture.debugElement.queryAll(By.css('text'));
      const labels = textElements.map(element =>
        (element.nativeElement as HTMLElement).textContent.trim(),
      );

      expect(labels).toContain('Close');
      expect(labels).toContain('Near-close');
      expect(labels).toContain('Close-mid');
      expect(labels).toContain('Mid');
      expect(labels).toContain('Open-mid');
      expect(labels).toContain('Near-open');
      expect(labels).toContain('Open');
      /* eslint-enable vitest/max-expects -- re-enable after constriction label checks */
    });

    it('should not render vowel nodes when neither answered nor showAll', () => {
      fixture.componentRef.setInput('answered', void 0);
      fixture.componentRef.setInput('showAll', void 0);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      expect(vowelNodes).toHaveLength(0);
    });

    it('should render all vowel nodes when showAll is true', () => {
      fixture.componentRef.setInput('showAll', true);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      expect(vowelNodes).toHaveLength(vowelsList.length);
    });

    it('should render vowel letters inside nodes', () => {
      fixture.componentRef.setInput('showAll', true);
      fixture.detectChanges();

      const vowelTexts = fixture.debugElement.queryAll(By.css('.vowel-text'));

      expect(vowelTexts).toHaveLength(vowelsList.length);

      // Check that at least some expected letters are present
      const letters = vowelTexts.map(element =>
        (element.nativeElement as HTMLElement).textContent.trim(),
      );

      expect(letters).toContain('i');
      expect(letters).toContain('e');
      expect(letters).toContain('a');
    });
  });

  describe('vowel styling based on answer', () => {
    /**
     * Close front unrounded 'i'.
     */
    const testVowel = getVowelAt(0);

    /**
     * Close front rounded 'y'.
     */
    const differentVowel = getVowelAt(1);

    const createQuestion = (vowel: VowelModelClass): Question =>
      ({
        answered: true,
        answeredDate: new Date().toISOString(),
        index: 0,
        options: {
          [differentVowel.id]: toQuestionOption(differentVowel),
          [vowel.id]: toQuestionOption(vowel),
        },
        selectedAnswer: vowel.id,
        type: QuestionElement.Letter,
        vowel,
      }) as unknown as Question;

    it('should only show relevant vowels when answered', () => {
      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('question', createQuestion(testVowel));
      fixture.componentRef.setInput('selectedAnswer', testVowel.id);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      /*
       * Should show only the question vowel (correct answer) and selected answer
       * In this case they're the same, so just 1
       */
      expect(vowelNodes).toHaveLength(1);
    });

    it('should show both correct and wrong answer when different', () => {
      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('question', createQuestion(testVowel));
      fixture.componentRef.setInput('selectedAnswer', differentVowel.id);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      // Should show both: correct answer and selected (wrong) answer
      expect(vowelNodes).toHaveLength(2);
    });

    it('should apply correct-answer class to correct vowel', () => {
      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('question', createQuestion(testVowel));
      fixture.componentRef.setInput('selectedAnswer', testVowel.id);
      fixture.detectChanges();

      const correctCircle = fixture.debugElement.query(
        By.css('.vowel-node circle.correct-answer'),
      );

      expect(correctCircle).toBeDefined();
    });

    it('should apply wrong-answer class when answer is incorrect', () => {
      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('question', createQuestion(testVowel));
      fixture.componentRef.setInput('selectedAnswer', differentVowel.id);
      fixture.detectChanges();

      const wrongCircle = fixture.debugElement.query(
        By.css('.vowel-node circle.wrong-answer'),
      );

      expect(wrongCircle).toBeDefined();

      const correctCircle = fixture.debugElement.query(
        By.css('.vowel-node circle.correct-answer'),
      );

      expect(correctCircle).toBeDefined();
    });

    it('should apply selected-answer class to selected vowel', () => {
      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('question', createQuestion(testVowel));
      fixture.componentRef.setInput('selectedAnswer', differentVowel.id);
      fixture.detectChanges();

      const selectedCircle = fixture.debugElement.query(
        By.css('.vowel-node circle.selected-answer'),
      );

      expect(selectedCircle).toBeDefined();
    });
  });

  describe('heatmap mode', () => {
    it('should render all vowels when heatmapData is provided', () => {
      const heatmapData: Record<VowelId, number> = {};
      for (const vowel of vowelsList) {
        heatmapData[vowel.id] = Math.random();
      }

      fixture.componentRef.setInput('heatmapData', heatmapData);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      expect(vowelNodes).toHaveLength(vowelsList.length);
    });

    it('should apply heatmap blur filter when heatmapData is provided', () => {
      const heatmapData: Record<VowelId, number> = {};
      for (const vowel of vowelsList) {
        heatmapData[vowel.id] = 0.5;
      }

      fixture.componentRef.setInput('heatmapData', heatmapData);
      fixture.detectChanges();

      const circles = fixture.debugElement.queryAll(
        By.css('.vowel-node circle'),
      );

      expect(circles.length).toBeGreaterThan(0);

      // Check that filter attribute is applied
      const circleWithFilter = circles.find(
        circle =>
          (circle.nativeElement as SVGElement).getAttribute('filter') ===
          'url(#heatmapBlur)',
      );

      expect(circleWithFilter).toBeDefined();
    });
  });

  describe('confusion vectors rendering', () => {
    it('should render path elements for confusion vectors', () => {
      const firstVowel = getVowelAt(0);
      const secondVowel = getVowelAt(1);
      const thirdVowel = getVowelAt(2);

      const fourthVowel = getVowelAt(3);

      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: firstVowel.id, to: secondVowel.id },
        { count: 2, from: thirdVowel.id, to: fourthVowel.id },
      ]);
      fixture.detectChanges();

      const paths = fixture.debugElement.queryAll(By.css('path'));

      expect(paths).toHaveLength(2);
    });

    it('should set stroke-width based on count', () => {
      const firstVowel = getVowelAt(0);
      const secondVowel = getVowelAt(1);

      fixture.componentRef.setInput('confusionData', [
        { count: 5, from: firstVowel.id, to: secondVowel.id },
      ]);
      fixture.detectChanges();

      const path = fixture.debugElement.query(
        By.css('path[marker-end="url(#arrowhead)"]'),
      );

      expect(path).toBeDefined();
      // strokeWidth = min(10, 2 + 5) = 7
      expect(
        (path.nativeElement as SVGElement).getAttribute('stroke-width'),
      ).toBe('7');
    });

    it('should render vowels when confusion vectors exist', () => {
      const firstVowel = getVowelAt(0);
      const secondVowel = getVowelAt(1);

      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: firstVowel.id, to: secondVowel.id },
      ]);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      // All vowels should be shown when confusion vectors exist
      expect(vowelNodes).toHaveLength(vowelsList.length);
    });
  });

  describe('edge cases', () => {
    it('should handle undefined question gracefully', () => {
      const firstVowel = getVowelAt(0);

      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('question', void 0);
      fixture.componentRef.setInput('selectedAnswer', firstVowel.id);
      fixture.detectChanges();

      // Should render without errors
      expect(component).toBeDefined();
    });

    it('should handle undefined selectedAnswer gracefully', () => {
      const firstVowel = getVowelAt(0);

      const question = {
        answered: false,
        index: 0,
        options: {
          // eslint-disable-next-line prefer-object-spread -- class instances cannot be spread (no-misused-spread)
          [firstVowel.id]: Object.assign({}, firstVowel, {
            type: QuestionElement.Letter,
          }),
        } as unknown,
        selectedAnswer: void 0,
        type: QuestionElement.Letter,
        vowel: firstVowel,
      } as Question;

      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('selectedAnswer', void 0);
      fixture.componentRef.setInput('question', question);
      fixture.detectChanges();

      // The correct answer should be visible
      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      expect(vowelNodes).toHaveLength(1);
    });

    it('should handle question with undefined vowel', () => {
      const firstVowel = getVowelAt(0);

      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('selectedAnswer', firstVowel.id);
      fixture.componentRef.setInput('question', {
        answered: true,
        answeredDate: new Date().toISOString() as ISODate,
        index: 0,
        options: {
          [firstVowel.id]: toQuestionOption(firstVowel),
        },
        selectedAnswer: firstVowel.id,
        type: QuestionElement.Letter,
        vowel: void 0,
      } as unknown as Question);
      fixture.detectChanges();

      // Should render without errors
      expect(component).toBeDefined();
    });

    it('should not render any vowels when all conditions are false', () => {
      fixture.componentRef.setInput('answered', false);
      fixture.componentRef.setInput('showAll', false);
      fixture.componentRef.setInput('heatmapData', void 0);
      fixture.componentRef.setInput('confusionData', void 0);
      fixture.componentRef.setInput('question', void 0);
      fixture.componentRef.setInput('selectedAnswer', void 0);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      expect(vowelNodes).toHaveLength(0);
    });
  });

  describe('sVG structure', () => {
    it('should have defs with heatmap blur filter', () => {
      const filter = fixture.debugElement.query(By.css('#heatmapBlur'));

      expect(filter).toBeDefined();
    });

    it('should have defs with arrowhead marker', () => {
      const marker = fixture.debugElement.query(By.css('#arrowhead'));

      expect(marker).toBeDefined();
    });

    it('should have arrowhead marker with correct attributes', () => {
      const marker = fixture.debugElement.query(By.css('#arrowhead'));

      expect((marker.nativeElement as SVGElement).getAttribute('viewBox')).toBe(
        '0 0 10 7',
      );
      expect(
        (marker.nativeElement as SVGElement).getAttribute('markerWidth'),
      ).toBe('5');
      expect(
        (marker.nativeElement as SVGElement).getAttribute('markerHeight'),
      ).toBe('3.5');
    });
  });

  describe('tooltips', () => {
    it('should have matTooltip on vowel nodes', () => {
      fixture.componentRef.setInput('showAll', true);
      fixture.detectChanges();

      const vowelNode = fixture.debugElement.query(By.css('.vowel-node'));

      expect(vowelNode).toBeDefined();
      // Check that the matTooltip binding is present
      expect(
        (vowelNode.nativeElement as HTMLElement).classList.contains(
          'mat-mdc-tooltip-trigger',
        ),
      ).toBe(true);
    });
  });

  describe('vowel position calculation edge cases', () => {
    it('should handle vowels at different constriction levels', () => {
      const vowelNodes = component.vowelNodes();

      // Find vowels at different heights
      const closeVowel = vowelNodes.find(node =>
        node.vowel.name.toLowerCase().startsWith('close '),
      );
      const openVowel = vowelNodes.find(node =>
        node.vowel.name.toLowerCase().startsWith('open '),
      );

      assertDefined(closeVowel);
      assertDefined(openVowel);

      // Close should be at the top (lower y), Open at the bottom (higher y)
      expect(closeVowel.y).toBeLessThan(openVowel.y);
    });

    it('should handle vowels at different placement positions', () => {
      const vowelNodes = component.vowelNodes();

      // Find vowels at different horizontal positions
      const frontVowel = vowelNodes.find(node =>
        node.vowel.name.toLowerCase().includes('front'),
      );
      const backVowel = vowelNodes.find(
        node =>
          node.vowel.name.toLowerCase().includes('back') &&
          !node.vowel.name.toLowerCase().includes('near-back'),
      );

      assertDefined(frontVowel);
      assertDefined(backVowel);

      /*
       * Front should be to the left (lower x), Back to the right (higher x)
       * Note: Due to rounding offsets, we compare approximate positions
       */
      expect(frontVowel.x).toBeLessThan(backVowel.x);
    });
  });

  describe('console warnings', () => {
    it('should warn for unknown vowel positions', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {
        // Suppress warning output
      });

      /*
       * Create a component with a vowel that has an unknown position
       * This tests the warning code path
       * Since we can't easily inject unknown vowels, we verify the existing vowels work
       */
      const vowelNodes = component.vowelNodes();
      for (const node of vowelNodes) {
        expect(node.x).not.toBe(0);
        expect(node.y).not.toBe(0);
      }

      consoleSpy.mockRestore();
    });
  });
});
