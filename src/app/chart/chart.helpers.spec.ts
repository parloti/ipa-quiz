import { describe, expect, it } from 'vitest';

import type { VowelId } from '../models';
import type { VowelNode } from './chart.helpers';

import { VowelModel } from '../models';
import { vowels } from '../vowels';
import {
  buildConfusionVector,
  computeChartCoords,
  CONSTRICTIONS,
  findBestMatchIndex,
  PADDING,
  PLACEMENTS,
} from './chart.helpers';

/**
 * Creates two real vowel fixtures for chart helper tests.
 * @returns Two distinct vowel models.
 * @throws {Error} When the shared vowel fixtures are unexpectedly empty.
 * @example
 * ```typescript
 * const { vowelA, vowelB } = getFixtureVowels();
 * ```
 */
function getFixtureVowels(): { vowelA: VowelModel; vowelB: VowelModel } {
  const [firstVowel, secondVowel] = Object.values(vowels);

  if (firstVowel === void 0 || secondVowel === void 0) {
    throw new Error('Expected at least two vowel fixtures.');
  }

  return {
    vowelA: new VowelModel(firstVowel),
    vowelB: new VowelModel(secondVowel),
  };
}

describe(
  () => 'chart.helpers',
  () => {
    describe(
      () => 'findBestMatchIndex',
      () => {
        it('should find the best matching constriction', () => {
          const result = findBestMatchIndex(
            'close front unrounded',
            CONSTRICTIONS,
          );

          expect(result).toBe(0);
        });

        it('should prefer longer matches', () => {
          const result = findBestMatchIndex(
            'near-close front unrounded',
            CONSTRICTIONS,
          );

          expect(result).toBe(1);
        });

        it('should return -1 for no match', () => {
          const result = findBestMatchIndex('unknown', CONSTRICTIONS);

          expect(result).toBe(-1);
        });
      },
    );

    describe(
      () => 'computeChartCoords',
      () => {
        const dimensions = {
          bottomWidth: 220,
          bottomY: 340,
          paddingX: 110,
          topLeftX: 110,
          topRightX: 490,
          topWidth: 380,
          topY: PADDING,
        };

        it('should compute coordinates for a front close vowel', () => {
          const result = computeChartCoords({
            cIndex: 0,
            dimensions,
            isRounded: false,
            pIndex: 0,
          });

          expect(result.x).toBeGreaterThan(0);
          expect(result.y).toBe(PADDING);
        });

        it('should offset rounded vowels to the right', () => {
          const unrounded = computeChartCoords({
            cIndex: 0,
            dimensions,
            isRounded: false,
            pIndex: 0,
          });
          const rounded = computeChartCoords({
            cIndex: 0,
            dimensions,
            isRounded: true,
            pIndex: 0,
          });

          expect(rounded.x).toBeGreaterThan(unrounded.x);
        });
      },
    );

    describe(
      () => 'buildConfusionVector',
      () => {
        const { vowelA, vowelB } = getFixtureVowels();

        /* eslint-disable id-length -- x/y are standard coordinate names */
        const nodeA: VowelNode = {
          isRounded: false,
          vowel: vowelA,
          x: 100,
          y: 300,
        };

        const nodeB: VowelNode = {
          isRounded: true,
          vowel: vowelB,
          x: 400,
          y: 60,
        };
        /* eslint-enable id-length -- re-enable after coordinate objects */

        it('should return void 0 when start node is missing', () => {
          const nodeMap = new Map<VowelId, VowelNode>();

          const result = buildConfusionVector(
            { count: 3, from: vowelA.id, to: vowelB.id },
            nodeMap,
            { svgHeight: 400, svgWidth: 600 },
          );

          expect(result).toBeUndefined();
        });

        it('should build a valid confusion vector', () => {
          const nodeMap = new Map<VowelId, VowelNode>([
            [vowelA.id, nodeA],
            [vowelB.id, nodeB],
          ]);

          const result = buildConfusionVector(
            { count: 3, from: vowelA.id, to: vowelB.id },
            nodeMap,
            { svgHeight: 400, svgWidth: 600 },
          );

          expect(result).toBeDefined();
          expect(result?.d).toContain('M');
          expect(result?.d).toContain('Q');
          expect(result?.strokeWidth).toBe(5);
        });

        it('should return void 0 for overlapping nodes', () => {
          const nodeMap = new Map<VowelId, VowelNode>([
            [vowelA.id, nodeA],
            [vowelB.id, { ...nodeA, vowel: vowelB }],
          ]);

          const result = buildConfusionVector(
            { count: 1, from: vowelA.id, to: vowelB.id },
            nodeMap,
            { svgHeight: 400, svgWidth: 600 },
          );

          expect(result).toBeUndefined();
        });
      },
    );

    describe(
      () => 'placements',
      () => {
        it('should contain five placement labels', () => {
          expect(PLACEMENTS).toHaveLength(5);
        });
      },
    );
  },
);
