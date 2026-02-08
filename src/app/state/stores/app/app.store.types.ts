import { QuestionsStore } from '../questions';
import { QuizzesStore } from '../quizzes';
import { SessionsStore } from '../sessions';

export type QuestionsStoreInstance = InstanceType<typeof QuestionsStore>;
export type QuizzesStoreInstance = InstanceType<typeof QuizzesStore>;
export type SessionsStoreInstance = InstanceType<typeof SessionsStore>;
