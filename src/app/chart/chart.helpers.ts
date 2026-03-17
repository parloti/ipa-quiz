import type { VowelId, VowelModel } from '../models';

interface ChartDimensions {
  bottomWidth: number;
  bottomY: number;
  paddingX: number;
  topLeftX: number;
  topRightX: number;
  topWidth: number;
  topY: number;
}

interface ConfusionEntry {
  count: number;
  from: VowelId;
  to: VowelId;
}

interface ConfusionVector {
  answer: VowelId;
  count: number;
  d: string;
  questions: VowelId;
  strokeWidth: number;
}

interface ControlPointParameters {
  end: VowelNode;
  length: number;
  start: VowelNode;
  svgHeight: number;
  svgWidth: number;
  ux: number;
  uy: number;
}

interface DirectionVector {
  length: number;
  ux: number;
  uy: number;
}

interface GridLine {
  label: string;
  type: string;
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

interface VowelNode {
  isRounded: boolean;
  vowel: VowelModel;
  x: number;
  y: number;
}

interface VowelPositionParameters {
  cIndex: number;
  dimensions: ChartDimensions;
  isRounded: boolean;
  pIndex: number;
}

const CONSTRICTIONS = [
  'Close',
  'Near-close',
  'Close-mid',
  'Mid',
  'Open-mid',
  'Near-open',
  'Open',
] as const;

const PADDING = 60;

const PLACEMENTS = [
  'Front',
  'Near-front',
  'Central',
  'Near-back',
  'Back',
] as const;

/**
 * Builds a single confusion vector between two positioned vowel nodes.
 * @param entry The confusion data entry with source and target vowels.
 * @param nodeMap Lookup map from vowel ID to positioned node.
 * @param svgDimensions Width and height of the SVG canvas.
 * @param svgDimensions.svgHeight The height of the SVG canvas.
 * @param svgDimensions.svgWidth The width of the SVG canvas.
 * @returns The confusion vector geometry, or void 0 if nodes are missing.
 * @example
 * ```typescript
 * buildConfusionVector(entry, nodeMap, { svgHeight: 400, svgWidth: 600 });
 * ```
 */
function buildConfusionVector(
  entry: ConfusionEntry,
  nodeMap: ReadonlyMap<VowelId, VowelNode>,
  svgDimensions: { svgHeight: number; svgWidth: number },
): ConfusionVector | undefined {
  const start = nodeMap.get(entry.from);
  const end = nodeMap.get(entry.to);
  if (start === void 0 || end === void 0) {
    return void 0;
  }

  const direction = computeDirection(start, end);
  if (direction === void 0) {
    return void 0;
  }

  const radius = 22;
  const controlPoint = computeControlPoint({
    ...direction,
    end,
    start,
    svgHeight: svgDimensions.svgHeight,
    svgWidth: svgDimensions.svgWidth,
  });

  return {
    answer: entry.to,
    count: entry.count,
    // eslint-disable-next-line id-length -- standard SVG path data attribute name
    d: `M ${start.x + direction.ux * radius} ${start.y + direction.uy * radius} Q ${controlPoint.cx} ${controlPoint.cy} ${end.x - direction.ux * radius} ${end.y - direction.uy * radius}`,
    questions: entry.from,
    strokeWidth: Math.min(10, 2 + entry.count),
  };
}

/**
 * Computes x/y coordinates on the trapezoid chart for a vowel position.
 * @param parameters The constriction/placement indices, rounding flag, and chart dimensions.
 * @returns Chart coordinates for the vowel node.
 * @example
 * ```typescript
 * computeChartCoords({ cIndex: 0, pIndex: 2, isRounded: true, dimensions });
 * ```
 */
function computeChartCoords(parameters: VowelPositionParameters): {
  x: number;
  y: number;
} {
  const yRatio = parameters.cIndex / (CONSTRICTIONS.length - 1);
  const yPos =
    parameters.dimensions.topY +
    yRatio * (parameters.dimensions.bottomY - parameters.dimensions.topY);
  const currentWidth =
    parameters.dimensions.topWidth -
    (parameters.dimensions.topWidth - parameters.dimensions.bottomWidth) *
      yRatio;

  const rightX = parameters.dimensions.topRightX;
  const leftX = rightX - currentWidth;
  const xRatio = parameters.pIndex / (PLACEMENTS.length - 1);
  const roundingOffset = 14;
  const xPos =
    leftX +
    xRatio * (rightX - leftX) +
    (parameters.isRounded ? roundingOffset : -roundingOffset);

  // eslint-disable-next-line id-length -- standard coordinate property names
  return { x: xPos, y: yPos };
}

/**
 * Computes a quadratic Bezier control point for a curved confusion line.
 * @param parameters The geometric parameters for computing the control point.
 * @returns The control point coordinates for the Bezier curve.
 * @example
 * ```typescript
 * computeControlPoint({ start, end, ux, uy, length, svgWidth: 600, svgHeight: 400 });
 * ```
 */
function computeControlPoint(parameters: ControlPointParameters): {
  cx: number;
  cy: number;
} {
  const midX = (parameters.start.x + parameters.end.x) / 2;
  const midY = (parameters.start.y + parameters.end.y) / 2;
  let perpX = -parameters.uy;
  let perpY = parameters.ux;
  const dot =
    perpX * (parameters.svgWidth / 2 - midX) +
    perpY * (parameters.svgHeight / 2 - midY);
  if (dot > 0) {
    perpX = -perpX;
    perpY = -perpY;
  }

  const offset = Math.min(60, parameters.length * 0.3);
  return { cx: midX + perpX * offset, cy: midY + perpY * offset };
}

/**
 * Computes a unit direction vector between two vowel nodes.
 * @param start The starting vowel node.
 * @param end The ending vowel node.
 * @returns The direction vector with unit components and length, or void 0 if too close.
 * @example
 * ```typescript
 * computeDirection(startNode, endNode);
 * ```
 */
function computeDirection(
  start: VowelNode,
  end: VowelNode,
): DirectionVector | undefined {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const length = Math.hypot(deltaX, deltaY);
  if (length < 1e-6) {
    return void 0;
  }

  return { length, ux: deltaX / length, uy: deltaY / length };
}

/**
 * Finds the best matching label index by longest substring match.
 * @param lowerName The lowercase vowel name to search within.
 * @param labels The array of labels to match against.
 * @returns The index of the best matching label, or -1 if no match found.
 * @example
 * ```typescript
 * findBestMatchIndex('close front unrounded', CONSTRICTIONS);
 * ```
 */
function findBestMatchIndex(
  lowerName: string,
  labels: readonly string[],
): number {
  let bestIndex = -1;
  let bestLength = -1;
  for (const [index, label] of labels.entries()) {
    const lowerLabel = label.toLowerCase();
    if (lowerName.includes(lowerLabel) && lowerLabel.length > bestLength) {
      bestLength = lowerLabel.length;
      bestIndex = index;
    }
  }
  return bestIndex;
}

export type {
  ChartDimensions,
  ConfusionEntry,
  ConfusionVector,
  GridLine,
  VowelNode,
};

export {
  buildConfusionVector,
  computeChartCoords,
  CONSTRICTIONS,
  findBestMatchIndex,
  PADDING,
  PLACEMENTS,
};
