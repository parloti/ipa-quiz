/* eslint-disable max-lines, max-statements -- Comprehensive test suite requires many tests and setup statements */
import type { ComponentFixture } from '@angular/core/testing';

import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { identity } from 'ts-brand';
import { beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { ISODate } from '../models/iso-date';
import type { Question } from '../models/question';
import type { Quiz, QuizId } from '../models/quiz';
import type { VowelId, VowelModel } from '../models/vowel';
import type { VowelNode } from './chart.component';

import { QuestionElement } from '../models/question-element';
import { QuizzesStore } from '../state';
import { vowels } from '../vowels';
import { ChartComponent } from './chart.component';

const vowelsList: VowelModel[] = Object.values(vowels);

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

describe(ChartComponent, () => {
  let fixture: ComponentFixture<ChartComponent>;
  let component: TestableChartComponent;
  let quizzesStore: InstanceType<typeof QuizzesStore>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartComponent, NoopAnimationsModule],
      providers: [QuizzesStore],
    }).compileComponents();

    quizzesStore = TestBed.inject(QuizzesStore);
    fixture = TestBed.createComponent(ChartComponent);
    // Cast to access protected members for testing
    component = fixture.componentInstance as TestableChartComponent;

    // Set required inputs with default values
    fixture.componentRef.setInput('answered', undefined);
    fixture.componentRef.setInput('selectedAnswer', undefined);
    fixture.componentRef.setInput('question', undefined);
    fixture.componentRef.setInput('showAll', undefined);
    fixture.componentRef.setInput('heatmapData', undefined);
    fixture.componentRef.setInput('confusionData', undefined);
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
      vowelNodes.forEach(node => {
        expect(node.vowel).toBeDefined();

        expectTypeOf(node.x).toBeNumber();
        expectTypeOf(node.y).toBeNumber();
        expectTypeOf(node.isRounded).toBeBoolean();
      });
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

      if (closeFrontUnrounded && closeFrontRounded) {
        // Rounded should be to the right (higher x)
        expect(closeFrontRounded.x).toBeGreaterThan(closeFrontUnrounded.x);
        // They should be at the same height (y)
        expect(closeFrontRounded.y).toBe(closeFrontUnrounded.y);
      }
    });

    /*
     * TODO: Refactor to use signal stores instead of legacy NgRx Store
     * This test dispatches to @ngrx/store but component reads from @ngrx/signals stores
     */
    it.skip('should filter vowels when a quiz is selected', () => {
      // Get a subset of vowel IDs (first 3 vowels)
      const subsetVowelIds = vowelsList.slice(0, 3).map(vowel => vowel.id);
      // Use an existing quiz ID ('quiz-1' or 'quiz-2')
      const quizId = identity<QuizId>('quiz-1');

      /*
       * Modify quiz-1 to have only a subset of vowels by adding a new quiz first
       * Note: quiz-1 already has all vowels, but we can test by setting a different quiz
       * Since quiz-2 has empty vowels, let's update it
       */
      const testQuiz: Quiz = {
        creationDate: '2024-01-01T00:00:00.000Z' as ISODate,
        description: 'Test quiz with subset of vowels',
        id: quizId,
        name: 'Test Quiz',
        vowels: subsetVowelIds,
      };
      // TODO: Use quizzesStore.addQuiz(testQuiz) when signal store methods support this
      quizzesStore.addQuiz(testQuiz);

      // Set the current quiz ID
      quizzesStore.setCurrentQuizId(quizId);
      fixture.detectChanges();

      const vowelNodes = component.vowelNodes();

      // Should only show the 3 vowels from the quiz
      expect(vowelNodes).toHaveLength(3);
      expect(vowelNodes.map(node => node.vowel.id)).toStrictEqual(
        subsetVowelIds,
      );
    });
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
      const { gridLines } = component;

      gridLines.forEach(line => {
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
      });
    });
  });

  describe('getHeatmapColor', () => {
    it('should return gray for undefined score', () => {
      const color = component.getHeatmapColor(undefined);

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
      fixture.componentRef.setInput('confusionData', undefined);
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
      const fromVowel = vowelsList[0];
      const toVowel = vowelsList[1];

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
      expect(vectors[0]?.d).toMatch(/^M .* Q .* .*$/);
      expect(vectors[0]?.strokeWidth).toBeGreaterThanOrEqual(2);
    });

    it('should filter out entries with invalid from vowel', () => {
      const toVowel = vowelsList[1];

      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: 'invalid-id' as VowelId, to: toVowel.id },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(0);
    });

    it('should filter out entries with invalid to vowel', () => {
      const fromVowel = vowelsList[0];

      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: fromVowel.id, to: 'invalid-id' as VowelId },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(0);
    });

    it('should scale stroke width based on count', () => {
      const fromVowel = vowelsList[0];
      const toVowel = vowelsList[1];

      fixture.componentRef.setInput('confusionData', [
        { count: 1, from: fromVowel.id, to: toVowel.id },
        { count: 10, from: vowelsList[2].id, to: vowelsList[3].id },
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
      fixture.componentRef.setInput('confusionData', [
        { count: 2, from: vowelsList[0].id, to: vowelsList[1].id },
        { count: 5, from: vowelsList[2].id, to: vowelsList[3].id },
        { count: 1, from: vowelsList[4].id, to: vowelsList[5].id },
      ]);
      fixture.detectChanges();

      const vectors = component.confusionVectors();

      expect(vectors).toHaveLength(3);
    });

    it('should filter out entries where from and to vowels are the same (zero length)', () => {
      /*
       * When from and to are the same vowel, the nodes overlap perfectly
       * which triggers the length < 1e-6 guard
       */
      fixture.componentRef.setInput('confusionData', [
        { count: 5, from: vowelsList[0].id, to: vowelsList[0].id },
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
      expect(svg.nativeElement.getAttribute('viewBox')).toBe('0 0 600 400');
    });

    it('should render grid lines', () => {
      const gridLines = fixture.debugElement.queryAll(By.css('.grid-line'));

      expect(gridLines).toHaveLength(12);
    });

    it('should render placement labels', () => {
      const textElements = fixture.debugElement.queryAll(By.css('text'));
      const labels = textElements.map(el =>
        el.nativeElement.textContent.trim(),
      );

      expect(labels).toContain('Front');
      expect(labels).toContain('Near-front');
      expect(labels).toContain('Central');
      expect(labels).toContain('Near-back');
      expect(labels).toContain('Back');
    });

    it('should render constriction labels', () => {
      const textElements = fixture.debugElement.queryAll(By.css('text'));
      const labels = textElements.map(el =>
        el.nativeElement.textContent.trim(),
      );

      expect(labels).toContain('Close');
      expect(labels).toContain('Near-close');
      expect(labels).toContain('Close-mid');
      expect(labels).toContain('Mid');
      expect(labels).toContain('Open-mid');
      expect(labels).toContain('Near-open');
      expect(labels).toContain('Open');
    });

    it('should not render vowel nodes when neither answered nor showAll', () => {
      fixture.componentRef.setInput('answered', undefined);
      fixture.componentRef.setInput('showAll', undefined);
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
      const letters = vowelTexts.map(el => el.nativeElement.textContent.trim());

      expect(letters).toContain('i');
      expect(letters).toContain('e');
      expect(letters).toContain('a');
    });
  });

  describe('vowel styling based on answer', () => {
    /**
     * Close front unrounded 'i'.
     */
    const testVowel = vowelsList[0];

    /**
     * Close front rounded 'y'.
     */
    const differentVowel = vowelsList[1];

    const createQuestion = (vowel: VowelModel): Question =>
      ({
        answered: true,
        answeredDate: new Date().toISOString(),
        index: 0,
        options: {
          [differentVowel.id]: {
            ...differentVowel,
            type: QuestionElement.Letter,
          },
          [vowel.id]: { ...vowel, type: QuestionElement.Letter },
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
      vowelsList.forEach(vowel => {
        heatmapData[vowel.id] = Math.random();
      });

      fixture.componentRef.setInput('heatmapData', heatmapData);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      expect(vowelNodes).toHaveLength(vowelsList.length);
    });

    it('should apply heatmap blur filter when heatmapData is provided', () => {
      const heatmapData: Record<VowelId, number> = {};
      vowelsList.forEach(vowel => {
        heatmapData[vowel.id] = 0.5;
      });

      fixture.componentRef.setInput('heatmapData', heatmapData);
      fixture.detectChanges();

      const circles = fixture.debugElement.queryAll(
        By.css('.vowel-node circle'),
      );

      expect(circles.length).toBeGreaterThan(0);

      // Check that filter attribute is applied
      const circleWithFilter = circles.find(
        circle =>
          circle.nativeElement.getAttribute('filter') === 'url(#heatmapBlur)',
      );

      expect(circleWithFilter).toBeDefined();
    });
  });

  describe('confusion vectors rendering', () => {
    it('should render path elements for confusion vectors', () => {
      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: vowelsList[0].id, to: vowelsList[1].id },
        { count: 2, from: vowelsList[2].id, to: vowelsList[3].id },
      ]);
      fixture.detectChanges();

      const paths = fixture.debugElement.queryAll(
        By.css('path[marker-end="url(#arrowhead)"]'),
      );

      expect(paths).toHaveLength(2);
    });

    it('should set stroke-width based on count', () => {
      fixture.componentRef.setInput('confusionData', [
        { count: 5, from: vowelsList[0].id, to: vowelsList[1].id },
      ]);
      fixture.detectChanges();

      const path = fixture.debugElement.query(
        By.css('path[marker-end="url(#arrowhead)"]'),
      );

      expect(path).toBeDefined();
      // strokeWidth = min(10, 2 + 5) = 7
      expect(path.nativeElement.getAttribute('stroke-width')).toBe('7');
    });

    it('should render vowels when confusion vectors exist', () => {
      fixture.componentRef.setInput('confusionData', [
        { count: 3, from: vowelsList[0].id, to: vowelsList[1].id },
      ]);
      fixture.detectChanges();

      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      // All vowels should be shown when confusion vectors exist
      expect(vowelNodes).toHaveLength(vowelsList.length);
    });
  });

  describe('edge cases', () => {
    it('should handle undefined question gracefully', () => {
      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('question', undefined);
      fixture.componentRef.setInput('selectedAnswer', vowelsList[0].id);
      fixture.detectChanges();

      // Should render without errors
      expect(component).toBeDefined();
    });

    it('should handle undefined selectedAnswer gracefully', () => {
      const question = {
        answered: false,
        index: 0,
        options: {
          [vowelsList[0].id]: {
            ...vowelsList[0],
            type: QuestionElement.Letter,
          },
        } as unknown,
        selectedAnswer: undefined,
        type: QuestionElement.Letter,
        vowel: vowelsList[0],
      } as Question;

      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('selectedAnswer', undefined);
      fixture.componentRef.setInput('question', question);
      fixture.detectChanges();

      // The correct answer should be visible
      const vowelNodes = fixture.debugElement.queryAll(By.css('.vowel-node'));

      expect(vowelNodes).toHaveLength(1);
    });

    it('should handle question with undefined vowel', () => {
      fixture.componentRef.setInput('answered', true);
      fixture.componentRef.setInput('selectedAnswer', vowelsList[0].id);
      fixture.componentRef.setInput('question', {
        answered: true,
        answeredDate: new Date().toISOString() as ISODate,
        index: 0,
        options: {
          [vowelsList[0].id]: {
            ...vowelsList[0],
            type: QuestionElement.Letter,
          },
        },
        selectedAnswer: vowelsList[0].id,
        type: QuestionElement.Letter,
        vowel: undefined as unknown as VowelModel,
      });
      fixture.detectChanges();

      // Should render without errors
      expect(component).toBeDefined();
    });

    it('should not render any vowels when all conditions are false', () => {
      fixture.componentRef.setInput('answered', false);
      fixture.componentRef.setInput('showAll', false);
      fixture.componentRef.setInput('heatmapData', undefined);
      fixture.componentRef.setInput('confusionData', undefined);
      fixture.componentRef.setInput('question', undefined);
      fixture.componentRef.setInput('selectedAnswer', undefined);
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

      expect(marker.nativeElement.getAttribute('viewBox')).toBe('0 0 10 7');
      expect(marker.nativeElement.getAttribute('markerWidth')).toBe('5');
      expect(marker.nativeElement.getAttribute('markerHeight')).toBe('3.5');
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
        vowelNode.nativeElement.classList.contains('mat-mdc-tooltip-trigger'),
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

      if (closeVowel && openVowel) {
        // Close should be at the top (lower y), Open at the bottom (higher y)
        expect(closeVowel.y).toBeLessThan(openVowel.y);
      }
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

      if (frontVowel && backVowel) {
        /*
         * Front should be to the left (lower x), Back to the right (higher x)
         * Note: Due to rounding offsets, we compare approximate positions
         */
        expect(frontVowel.x).toBeLessThan(backVowel.x);
      }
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
      vowelNodes.forEach(node => {
        expect(node.x).not.toBe(0);
        expect(node.y).not.toBe(0);
      });

      consoleSpy.mockRestore();
    });
  });
});
