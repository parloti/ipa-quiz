import type { QuestionsStore } from '../questions';
import type { QuizzesStore } from '../quizzes';
import type { SessionsStore } from '../sessions';

type QuestionsStoreInstance = InstanceType<typeof QuestionsStore>;
type QuizzesStoreInstance = InstanceType<typeof QuizzesStore>;
type SessionsStoreInstance = InstanceType<typeof SessionsStore>;

export type {
  QuestionsStoreInstance,
  QuizzesStoreInstance,
  SessionsStoreInstance,
};
