import type { INormalizedState } from './state-normalization';

interface CloudDiffInput {
  changes: Record<string, unknown>;
  constructorName: string;
  nextState?: INormalizedState;
  previousState?: INormalizedState;
}

/**
 * No-op logger for cloud sync diffs.
 * @param input Describes the diff context and payload.
 * @example
 * ```typescript
 * logCloudDiff({ changes: {}, constructorName: 'State' });
 * ```
 */
export function logCloudDiff(input: CloudDiffInput): void {
  void input;
}
