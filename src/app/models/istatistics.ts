import type { VowelId } from './vowel';

export interface IStatistics {
  answered: number;
  correct: number;
  currentStreak: number;
  itens: number;
  longestStreak: number;
  seen: Set<VowelId>;
  seenLength: number;
  unSeen: number;
  wrong: number;
}
