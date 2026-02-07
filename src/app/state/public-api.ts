// Common exports
export * from './common';
export { formatType } from './factory/creators';
export type { CreatorFactory, CreatorType } from './factory/creators';

// Effects exports (for compatibility during migration)
export {
  createQuestionsWithSounds,
  enrichQuestionsWithSounds,
} from './effects';

// Legacy exports for test compatibility (deprecated)
export {
  questionsActions,
  questionsReducer,
  questionsSelectors,
  quizzesActions,
  quizzesReducer,
  quizzesSelectors,
  sessionsActions,
  sessionsReducer,
  sessionsSelectors,
} from './features';

export type { QuestionsState, QuizzesState, SessionsState } from './features';
export { rootActions, rootReducer, rootSelectors } from './root-store';

// Router exports
export {
  APP_ROUTER_NAVIGATED,
  APP_ROUTER_NAVIGATION,
  RouterSerializer,
} from './router';
export type { AppRouterState } from './router';
// Signal stores (new architecture)
export {
  AppStore,
  QuestionsStore,
  QuizzesStore,
  SessionMethods,
  SessionsStore,
} from './stores';
