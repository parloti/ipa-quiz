// Common exports
export * from './common';

// Effects exports
export {
  AppEffects,
  createQuestionsWithSounds,
  enrichQuestionsWithSounds,
} from './effects';
// Provider exports
export { provideFeatureStates } from './feature-states';

// Feature exports
export {
  // Questions
  questionsActions,
  QuestionsFacade,
  questionsReducer,
  questionsSelectors,
  // Quizzes
  quizzesActions,
  QuizzesFacade,
  quizzesReducer,
  quizzesSelectors,
  // Sessions
  sessionsActions,
  SessionsFacade,
  sessionsReducer,
  sessionsSelectors,
} from './features';

export type { QuestionsState, QuizzesState, SessionsState } from './features';
export { provideAppStore } from './provide-app-store';

// Root store exports
export {
  provideMetaReducer,
  rootActions,
  RootFacade,
  rootReducer,
  rootSelectors,
} from './root-store';

// Router exports
export {
  APP_ROUTER_NAVIGATED,
  APP_ROUTER_NAVIGATION,
  RouterSerializer,
} from './router';
export type { AppRouterState } from './router';

// Testing compatibility exports (deprecated)
export { actions, quizFeature } from './testing';
