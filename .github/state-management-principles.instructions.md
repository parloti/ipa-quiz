---
applyTo: '**'
---

<!--
State Management Philosophy (Conceptual)

Purpose: Explain why the architecture exists.
Audience: Humans onboarding to the project.
Volatility: Low.
-->

# State Management Principles

## NgRx Usage Guidelines

### Keep State Lean

NgRx state should be plain, immutable objects without methods or getters.

### Use Selectors for Transformation

Instead of instantiating classes in components, prefer selectors to map plain entity state into view models.

### Class vs. Interface

If you need getters or methods, use a Class for the UI model. Only instantiate classes in selectors so the store remains serializable.

### Summary Table

| Role         | Recommended Name     | Structure       |
| ------------ | -------------------- | --------------- |
| Store State  | `[EntityName]Entity` | Plain Interface |
| Component/UI | `[EntityName]Model`  | Class           |
| API Data     | `[EntityName]DTO`    | Plain Interface |

## Facade Guidelines

### Pure Signal Facades

To ensure components remain agnostic of the underlying state management library, the Facade must perform the conversion from Observables to Signals.

❌ Avoid: Exposing Observables or local conversion in components

```typescript
// Component remains "polluted" with RxJS logic
private readonly data$ = inject(DataFacade).entities$;
protected readonly data = toSignal(this.data$);
```

✅ Prefer: Exposing Signals from the Facade

```typescript
// Facade handles the RxJS-to-Signal bridge
@Injectable({ providedIn: 'root' })
export class DataFacade {
  private readonly store = inject(Store);

  // Component consumes this as a standard Signal
  public readonly entities = toSignal(this.store.select(selectEntities), { initialValue: [] });
}

// Component implementation (Dumb to NgRx/RxJS)
protected readonly entities = inject(DataFacade).entities;
```

### Component-State Separation

Components should interact with a Signal-only API. The facade acts as the translation layer:

- ❌ No Store Injection: Components must not inject Store.
- ❌ No RxJS Interop in UI: Components must not use toSignal() or toObservable().
- ❌ No Selectors in UI: Components must not import or use NgRx selectors.
- ✅ Signal-Based Facades: Components only inject Facades that expose Signal<T> and methods for triggers.

## Benefits of Selectors

1. **Memoization**: NgRx selectors are memoized, preventing unnecessary recomputation
2. **Reusability**: Selectors can be reused across multiple components
3. **Testability**: Selectors are pure functions, easy to unit test
4. **Single Source of Truth**: State derivation logic lives in one place
5. **Performance**: Reduces duplicate computations across the app

---
