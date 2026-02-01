# Migration Plan: @ngrx/store → @ngrx/signals

## Executive Summary

This document outlines the migration from **@ngrx/store** (Redux-style) to **@ngrx/signals** (signal-based state management). The migration aligns with Angular's reactive signals architecture and the project's existing "Pure Signal Facades" principle.

---

## Current Architecture Analysis

### Features to Migrate

| Feature     | Type   | Files                                                     | Complexity |
| ----------- | ------ | --------------------------------------------------------- | ---------- |
| `quizzes`   | Entity | actions, reducer, selectors, facade                       | Medium     |
| `sessions`  | Entity | actions, reducer, selectors, facade                       | Low        |
| `questions` | Entity | actions, reducer, selectors, facade                       | Medium     |
| `root`      | Global | reducer, selectors, facade, router state, cross-selectors | High       |

### Dependencies

```
@ngrx/store         → signalStore, patchState
@ngrx/entity        → withEntities
@ngrx/effects       → rxMethod (or Angular effects)
@ngrx/router-store  → Angular Router signals (inject(Router))
ngrx-immer          → No longer needed (signals are mutable in patchState context)
```

### Current File Structure (to be replaced)

```
src/app/state/
├── common/feature-names/         # Keep (feature naming)
├── effects/app.effects.ts        # Replace with rxMethod or services
├── factory/creators/             # Remove
├── features/
│   ├── questions/*.ts            # Replace with signal store
│   ├── quizzes/*.ts              # Replace with signal store
│   └── sessions/*.ts             # Replace with signal store
├── root-store/                   # Merge into signal stores
├── provide-app-store.ts          # Replace with provideSignalStore
└── feature-states.ts             # Remove (no longer needed)
```

---

## Target Architecture

### New File Structure

```
src/app/state/
├── index.ts
├── public-api.ts
├── provide-app-state.ts           # Signal store provider
│
├── common/
│   ├── feature-names/             # Keep as-is
│   └── states/                    # Convert to signal state types
│
├── stores/
│   ├── quizzes/
│   │   ├── quizzes.store.ts       # signalStore with withEntities
│   │   ├── quizzes.store.spec.ts
│   │   └── index.ts
│   ├── sessions/
│   │   ├── sessions.store.ts
│   │   ├── sessions.store.spec.ts
│   │   └── index.ts
│   ├── questions/
│   │   ├── questions.store.ts
│   │   ├── questions.store.spec.ts
│   │   └── index.ts
│   └── app/
│       ├── app.store.ts           # Root-level state (quiz navigation, etc.)
│       ├── app.store.spec.ts
│       └── index.ts
│
├── computed/                      # Cross-store computed selectors
│   ├── current-quiz.computed.ts
│   ├── statistics.computed.ts
│   └── index.ts
│
└── methods/                       # Async operations (replaces effects)
    ├── create-session.method.ts
    ├── cloud-sync.method.ts
    └── index.ts
```

---

## Migration Phases

### Phase 1: Setup & Parallel Infrastructure

**Goal**: Install dependencies and create parallel signal stores without breaking existing code.

#### Tasks

1. ✅ Install `@ngrx/signals` (already done via `ng add`)
2. Create new `stores/` folder structure
3. Create signal stores alongside existing store (dual-write phase)

#### Deliverables

- [ ] `src/app/state/stores/quizzes/quizzes.store.ts`
- [ ] `src/app/state/stores/sessions/sessions.store.ts`
- [ ] `src/app/state/stores/questions/questions.store.ts`
- [ ] `src/app/state/stores/app/app.store.ts`

---

### Phase 2: Migrate Entity Features

**Goal**: Replace `@ngrx/entity` + `@ngrx/store` with `@ngrx/signals` + `withEntities`.

#### 2.1 Quizzes Store

**Before** (`quizzes.reducer.ts` + `quizzes.selectors.ts` + `quizzes.facade.ts`):

```typescript
// Reducer with EntityAdapter
export const quizzesReducer = createReducer(
  initialQuizzesState,
  on(quizzesActions.addQuiz, (state, { quiz }) =>
    quizzesAdapter.setOne(quiz, state),
  ),
);

// Facade exposing Observables
export class QuizzesFacade {
  public readonly quizzes$: Observable<Quiz[]> = this.store$.select(...);
}
```

**After** (`quizzes.store.ts`):

```typescript
import { signalStore, withEntities, withMethods, withComputed } from '@ngrx/signals';
import { addEntity, setEntity, updateEntity, removeEntity } from '@ngrx/signals/entities';

type QuizzesState = {
  currentQuizId: QuizId | undefined;
};

export const QuizzesStore = signalStore(
  { providedIn: 'root' },
  withEntities<Quiz>(),
  withState<QuizzesState>({ currentQuizId: undefined }),
  withComputed(({ entities, currentQuizId }) => ({
    currentQuiz: computed(() => {
      const id = currentQuizId();
      return id ? entities().find(q => q.id === id) : undefined;
    }),
    sortedQuizzes: computed(() => [...entities()].sort((a, b) => a.creationDate.localeCompare(b.creationDate))),
  })),
  withMethods(store => ({
    addQuiz(quiz: Quiz): void {
      patchState(store, addEntity(quiz));
    },
    setCurrentQuiz(quizId: QuizId): void {
      patchState(store, { currentQuizId: quizId });
    },
    openSession(quizId: QuizId, sessionId: SessionId): void {
      patchState(store, updateEntity({ id: quizId, changes: { currentSessionId: sessionId } }));
    },
  })),
);
```

#### 2.2 Sessions Store

```typescript
export const SessionsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Session>(),
  withComputed(({ entities }) => ({
    sessionsByQuizId: computed(() => {
      const sessions = entities();
      return (quizId: QuizId) => sessions.filter(s => s.quizId === quizId);
    }),
  })),
  withMethods(store => ({
    addSession(session: Session): void {
      patchState(store, addEntity(session));
    },
    updateQuestionIndex(sessionId: SessionId, index: number): void {
      patchState(store, updateEntity({ id: sessionId, changes: { currentQuestionIndex: index } }));
    },
  })),
);
```

#### 2.3 Questions Store

```typescript
export const QuestionsStore = signalStore(
  { providedIn: 'root' },
  withEntities<Question>(),
  withComputed(({ entities }) => ({
    questionsBySessionId: computed(() => {
      const questions = entities();
      return (sessionId: SessionId) => questions.filter(q => q.sessionId === sessionId);
    }),
  })),
  withMethods(store => ({
    addQuestions(questions: Question[]): void {
      patchState(store, addEntities(questions));
    },
    selectAnswer(questionId: QuestionId, selectedAnswer: VowelId): void {
      patchState(store, updateEntity({ id: questionId, changes: { selectedAnswer } }));
    },
    markAnswered(questionId: QuestionId, date: string): void {
      patchState(store, updateEntity({ id: questionId, changes: { answeredAt: date } }));
    },
  })),
);
```

---

### Phase 3: Migrate Effects to rxMethod

**Goal**: Replace `@ngrx/effects` with `rxMethod` from `@ngrx/signals/rxjs-interop`.

#### Before (`app.effects.ts`):

```typescript
createQuizSession$ = createEffect(() =>
  this.actions$.pipe(
    ofType(quizzesActions.createQuizSession),
    mergeMap(async ({ quiz }) => {
      // ... create session logic
    }),
  ),
);
```

#### After (inside store or separate method file):

```typescript
import { rxMethod } from '@ngrx/signals/rxjs-interop';

export const QuizzesStore = signalStore(
  // ...
  withMethods((store, phonemeSoundsService = inject(PhonemeSoundsService)) => ({
    createSession: rxMethod<Quiz>(
      pipe(
        switchMap(async quiz => {
          const sessionId = `session-${crypto.randomUUID()}` as SessionId;
          const creationDate = new Date().toISOString() as ISODate;
          const questions = await createQuestionsWithSounds(sessionId, phonemeSoundsService);
          return { quiz, sessionId, creationDate, questions };
        }),
        tap(({ quiz, sessionId, creationDate, questions }) => {
          // Update multiple stores atomically
          inject(SessionsStore).addSession({ id: sessionId, quizId: quiz.id, creationDate, currentQuestionIndex: 0 });
          inject(QuestionsStore).addQuestions(questions);
          store.openSession(quiz.id, sessionId);
        }),
      ),
    ),
  })),
);
```

---

### Phase 4: Migrate Cross-Store Selectors

**Goal**: Replace `root.selectors.ts` with computed signals that combine multiple stores.

#### Option A: Dedicated Computed Service

```typescript
// computed/quiz-statistics.computed.ts
@Injectable({ providedIn: 'root' })
export class QuizStatisticsComputed {
  private readonly quizzesStore = inject(QuizzesStore);
  private readonly sessionsStore = inject(SessionsStore);
  private readonly questionsStore = inject(QuestionsStore);

  readonly currentQuizSessions = computed(() => {
    const quiz = this.quizzesStore.currentQuiz();
    if (!quiz) return [];
    return this.sessionsStore.sessionsByQuizId()(quiz.id);
  });

  readonly statistics = computed(() => {
    const sessions = this.currentQuizSessions();
    // ... compute statistics
  });
}
```

#### Option B: Inline in Component (for simple cases)

```typescript
// In component
protected readonly currentQuiz = inject(QuizzesStore).currentQuiz;
```

---

### Phase 5: Migrate Router State

**Goal**: Replace `@ngrx/router-store` with Angular's native router signals.

#### Before:

```typescript
import { getRouterSelectors, RouterReducerState } from '@ngrx/router-store';
```

#### After:

```typescript
// app.store.ts or dedicated navigation.store.ts
export const AppStore = signalStore(
  { providedIn: 'root' },
  withState<{ currentQuizId: QuizId | undefined }>({ currentQuizId: undefined }),
  withMethods((store, router = inject(Router)) => ({
    syncFromRoute(quizId: QuizId | undefined): void {
      patchState(store, { currentQuizId: quizId });
    },
    navigateToQuiz(quizId: QuizId): void {
      router.navigate(['/quiz', quizId]);
    },
  })),
);

// In route guard or component
const route = inject(ActivatedRoute);
effect(() => {
  const quizId = route.snapshot.paramMap.get('id') as QuizId;
  inject(AppStore).syncFromRoute(quizId);
});
```

---

### Phase 6: Update Components

**Goal**: Migrate from Observable-based facades to Signal stores.

#### Before:

```typescript
// Component
private readonly quizzesFacade = inject(QuizzesFacade);
protected readonly index$ = toSignal(this.quizzesFacade.currentQuestionIndex$);
```

#### After:

```typescript
// Component
protected readonly quizzesStore = inject(QuizzesStore);
protected readonly index = this.quizzesStore.currentQuestionIndex;
// OR for cross-store computed:
protected readonly statistics = inject(QuizStatisticsComputed).statistics;
```

---

### Phase 7: Cleanup

**Goal**: Remove legacy @ngrx/store code and dependencies.

#### Files to Remove

- [ ] `src/app/state/effects/` (entire folder)
- [ ] `src/app/state/factory/` (entire folder)
- [ ] `src/app/state/features/*/actions.ts`
- [ ] `src/app/state/features/*/reducer.ts`
- [ ] `src/app/state/features/*/selectors.ts`
- [ ] `src/app/state/features/*/facade.ts`
- [ ] `src/app/state/root-store/` (merge into app.store.ts)
- [ ] `src/app/state/router/` (use native Angular router)
- [ ] `src/app/state/provide-app-store.ts`
- [ ] `src/app/state/feature-states.ts`

#### Dependencies to Remove

```json
{
  "dependencies": {
    "@ngrx/effects": "remove",
    "@ngrx/entity": "remove (use @ngrx/signals/entities)",
    "@ngrx/router-store": "remove",
    "@ngrx/store": "remove",
    "@ngrx/store-devtools": "replace with @ngrx/signals/devtools",
    "ngrx-immer": "remove"
  }
}
```

#### Update `provide-app-state.ts`

```typescript
export function provideAppState() {
  return [
    // Signal stores are providedIn: 'root', no explicit providers needed
    // Optional: DevTools
    // provideSignalStoreDevtools(),
  ];
}
```

---

## Migration Checklist

### Pre-Migration

- [x] Install `@ngrx/signals`
- [ ] Read [NgRx Signals documentation](https://ngrx.io/guide/signals)
- [ ] Update `ngrx-architecture.instructions.md` to reflect new patterns

### Phase 1: Setup

- [ ] Create `stores/` folder structure
- [ ] Create placeholder store files

### Phase 2: Entity Stores

- [ ] Migrate `quizzes` store
- [ ] Migrate `sessions` store
- [ ] Migrate `questions` store
- [ ] Write unit tests for each store

### Phase 3: Effects → rxMethod

- [ ] Migrate `createQuizSession` effect
- [ ] Migrate `goToNewSession` effect
- [ ] Migrate `cloudSync` effect
- [ ] Migrate `goBack` effect

### Phase 4: Cross-Store Computed

- [ ] Create `QuizStatisticsComputed` service
- [ ] Migrate all selectors from `root.selectors.ts`
- [ ] Test cross-store reactivity

### Phase 5: Router State

- [ ] Remove `@ngrx/router-store`
- [ ] Use Angular's `ActivatedRoute` signals
- [ ] Update route guards/resolvers

### Phase 6: Components

- [ ] Update `QuizComponent`
- [ ] Update `ChartComponent`
- [ ] Update `QuizHomeComponent`
- [ ] Update `QuizzesHomeComponent`
- [ ] Remove all `toSignal()` calls (stores expose signals directly)

### Phase 7: Cleanup

- [ ] Remove legacy files
- [ ] Update `package.json`
- [ ] Run `npm run validate` (twice per protocol)
- [ ] Update documentation

---

## Risks & Mitigations

| Risk                               | Mitigation                                      |
| ---------------------------------- | ----------------------------------------------- |
| Breaking changes during dual-write | Comprehensive test coverage before migration    |
| Performance regression             | Benchmark before/after for critical paths       |
| DevTools incompatibility           | Use `@ngrx/signals/devtools` for debugging      |
| Cross-store reactivity issues      | Use computed signals with explicit dependencies |
| Router state sync                  | Angular effects to sync route params to store   |

---

## Benefits After Migration

1. **Reduced Boilerplate**: No actions, reducers, selectors—just signals and methods
2. **Type Safety**: Better type inference with signal stores
3. **Angular Alignment**: Uses Angular's native reactivity model
4. **Simpler Testing**: Direct method calls instead of action dispatching
5. **Smaller Bundle**: `@ngrx/signals` is lighter than full `@ngrx/store` suite
6. **DevX**: IntelliSense works better with signal store methods

---

## References

- [NgRx Signals Documentation](https://ngrx.io/guide/signals)
- [NgRx Signal Store with Entities](https://ngrx.io/guide/signals/signal-store-entities)
- [rxMethod for Async Operations](https://ngrx.io/guide/signals/rxjs-interop)
- [Migration Guide (Official)](https://ngrx.io/guide/migration/v18)
