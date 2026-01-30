import type { EnvironmentProviders, Provider } from '@angular/core';

import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';

import { featureNames } from './common';
import { AppEffects } from './effects';
import { questionsReducer, quizzesReducer, sessionsReducer } from './features';

/**
 * Provides the feature states for the application.
 * @returns An array of providers for the feature states.
 * @example
 * ```typescript
 * ```
 */
export function provideFeatureStates(): (EnvironmentProviders | Provider)[] {
  return [
    provideState({ name: featureNames.quizzes, reducer: quizzesReducer }),
    provideState({ name: featureNames.sessions, reducer: sessionsReducer }),
    provideState({ name: featureNames.questions, reducer: questionsReducer }),
    provideEffects(AppEffects),
  ];
}
