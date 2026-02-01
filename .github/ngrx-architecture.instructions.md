---
applyTo: "**"
---

<!--
NgRx Architecture & Implementation Guide

Purpose: Concrete “how to build features” instructions.
Audience: Developers implementing state features.
Volatility: Medium–High.
-->

# NgRx State Management Architecture

This document describes the architecture and folder structure for NgRx-based state management. Follow this structure to maintain consistency across features and projects.

---

## Overview

This state management system is built on top of NgRx with a factory-based architecture that provides:

- **Two feature types**: Entity (collection) and Single (singleton) states
- **Reusable base classes** for facades, effects, services, selectors, and reducers
- **Type-safe feature tokens** using Angular's dependency injection
- **Consistent file naming conventions** across all features

---

## Folder Structure

```
src/app/state/
├── index.ts                    # Re-exports public-api.ts
├── public-api.ts               # Public exports for external consumption
├── provide-app-store.ts        # Root store provider configuration
├── feature-states.ts           # Feature registration and providers
│
├── common/                     # Shared utilities and types
│   ├── feature-names/          # Feature name definitions
│   │   ├── entity-feature-names.ts    # Entity (collection) feature names
│   │   ├── single-feature-names.ts    # Single (singleton) feature names
│   │   └── feature-names.ts           # Combined feature names export
│   ├── states/                 # State interface definitions
│   │   ├── ibase.state.ts             # Base state interface
│   │   └── isingle.state.ts           # Single entity state interface
│   └── index.ts
│
├── factory/                    # Base classes and factory functions
│   ├── creators/               # Action creator factories
│   │   ├── base-creators.ts
│   │   ├── entity-creators.ts
│   │   └── single-creators.ts
│   ├── effects/                # Effect base classes
│   │   ├── base.effects.ts
│   │   ├── entity.effects.ts
│   │   └── single.effects.ts
│   ├── facade/                 # Facade base classes
│   │   ├── base.facade.ts
│   │   ├── entity.facade.ts
│   │   └── single.facade.ts
│   ├── feature/                # Feature creation utilities
│   │   ├── create-feature-token.ts
│   │   ├── entity-feature.ts
│   │   └── single-feature.ts
│   ├── reducers/               # Reducer factories
│   │   ├── base-reducer.ts
│   │   ├── entity-reducer.ts
│   │   └── single-reducer.ts
│   ├── selectors/              # Selector factories
│   │   ├── base-selectors.ts
│   │   ├── entity-selectors.ts
│   │   └── single-selectors.ts
│   ├── services/               # Service base classes
│   │   ├── entity.service.ts
│   │   └── single-entity.service.ts
│   └── index.ts
│
├── features/                   # Individual feature state modules
│   ├── deps.ts                 # Feature dependency exports
│   ├── index.ts                # Aggregated exports
│   │
│   ├── {feature-name}/         # Entity feature (collection)
│   │   ├── {feature}.creators.ts
│   │   ├── {feature}.effects.ts
│   │   ├── {feature}.facade.ts
│   │   ├── {feature}.feature.ts
│   │   ├── {feature}.reducer.ts
│   │   ├── {feature}.selectors.ts
│   │   ├── {feature}.service.ts
│   │   ├── i{feature}-feature.ts     # Feature type definitions
│   │   ├── index.ts
│   │   └── public-api.ts
│   │
│   └── {feature-name}/         # Single feature (singleton)
│       ├── {feature}.effects.ts
│       ├── {feature}.facade.ts
│       ├── {feature}.feature.ts
│       ├── {feature}.service.ts
│       ├── i{feature}-feature.ts
│       ├── index.ts
│       └── public-api.ts
│
├── root-store/                 # Root/global state
│   ├── root-creator.ts         # Root-level actions
│   ├── root-reducers.ts        # Root reducer
│   ├── root.facade.ts          # Root facade
│   ├── root.selectors.ts       # Root selectors
│   ├── meta-reducer.ts         # Meta-reducers (logging, etc.)
│   ├── router-serializer.ts    # Router state serializer
│   └── index.ts
│
├── router/                     # Router-related actions
│   ├── router.actions.ts
│   └── index.ts
│
└── rxjs/                       # RxJS utilities for state
    ├── exhaust-inner-map.ts
    ├── switch-inner-map.ts
    └── index.ts
```

---

## Feature Types

### 1. Entity Features (Collection State)

Used when managing a **collection of entities** (e.g., users, products, orders, items).

#### State Shape

```typescript
interface EntityState<TEntity> & IBaseState {
  ids: string[] | number[];
  entities: Record<string | number, TEntity>;
  // ...other fields
}
```

#### Required Files

| File                     | Description                     |
| ------------------------ | ------------------------------- |
| `{feature}.feature.ts`   | Feature token and configuration |
| `{feature}.creators.ts`  | Extra action creators           |
| `{feature}.reducer.ts`   | Extra reducer cases             |
| `{feature}.selectors.ts` | Extra selectors                 |
| `{feature}.effects.ts`   | Side effects                    |
| `{feature}.facade.ts`    | Component interface             |
| `{feature}.service.ts`   | API service                     |
| `i{feature}-feature.ts`  | Type definitions                |

#### Example: Entity Feature (Users)

**Type Definitions** (`iusers-feature.ts`):

```typescript
import type { IEntityCreators, IEntityFeature, IEntitySelectors } from '@app/state/factory';

// 1. Define Extra Creators (if any)
interface IUsersExtraCreators {
  promoteUser: ICreator<...>;
  blockUser: ICreator<...>;
}

// 2. Define Extra Selectors (if any)
interface IUsersExtraSelectors {
  selectAdmins: MemoizedSelector<...>;
}

// 3. Define Types
type IUsersExtraState = IBaseState;
type IUsersFeatureName = IFeatureNames['users'];
type IUsersLoadQuery = { role?: string; page?: number }; // Parameters for loading

// 4. Compose Interfaces
interface IUsersCreators extends IUsersExtraCreators,
  IEntityCreators<IUsersFeatureName, IUser, IUsersLoadQuery, IUsersExtraState> {}

interface IUsersSelectors extends IUsersExtraSelectors,
  IEntitySelectors<IUser, IUsersExtraState> {}

// 5. Final Feature Interface
interface IUsersFeature extends IEntityFeature<
  IUsersFeatureName, IUser, IUsersLoadQuery,
  IUsersExtraState, IUsersCreators, IUsersSelectors
> {}
```

**Feature Token** (`users.feature.ts`):

```typescript
export const USERS_FEATURE_TOKEN = createFeatureToken(featureName, () => {
  const createEntityFeature = inject(ENTITY_FEATURE_FACTORY_TOKEN);

  return createEntityFeature<...>({
    extraCreatorsFactory: createUsersCreators,
    extraReducerFactory: createUsersReducer,
    extraSelectorsFactory: createUsersSelectors,
    extraState,
    featureName,
    selectId: (user) => user.id, // Define entity ID
  });
});
```

**Facade** (`users.facade.ts`):

```typescript
@Injectable({ providedIn: "root" })
export class UsersFacade extends EntityFacade<
  IUsersFeatureName,
  IUser,
  IUsersLoadQuery,
  IUsersExtraState,
  IUsersCreators,
  IUsersSelectors
> {
  private readonly _feature = inject(USERS_FEATURE_TOKEN);

  protected override get feature(): IUsersFeature {
    return this._feature;
  }

  // Define Signals here (using toSignal)
  // public readonly admins = this.selectSignal(this.feature.selectors.selectAdmins);
}
```

---

### 2. Single Features (Singleton State)

Used when managing a **single object** (e.g., app configuration, user session, active theme).

#### State Shape

```typescript
interface ISingleState<TEntity> extends IBaseState {
  entity: TEntity | undefined;
  // ...other fields
}
```

#### Required Files

| File                    | Description                     |
| ----------------------- | ------------------------------- |
| `{feature}.feature.ts`  | Feature token and configuration |
| `{feature}.effects.ts`  | Side effects                    |
| `{feature}.facade.ts`   | Component interface             |
| `{feature}.service.ts`  | API service                     |
| `i{feature}-feature.ts` | Type definitions                |

> **Note**: Single features typically don't need extra creators, reducers, or selectors since the base factory provides standard CRUD functionality for a singleton.

#### Example: Single Feature (App Config)

**Type Definitions** (`iconfig-feature.ts`):

```typescript
// Define Types
type IConfigFeatureName = ISingleFeatureNames["config"];
type IConfigLoadQuery = { version: string }; // Query params for loading config
type IConfigState = ISingleState<IAppConfig>;

// Compose Interfaces
type IConfigCreators = ISingleCreators<
  IConfigFeatureName,
  IAppConfig,
  IConfigLoadQuery,
  IConfigState
>;
type IConfigSelectors = ISingleSelectors<IAppConfig, IConfigState>;

// Final Feature Interface
type IConfigFeature = ISingleFeature<
  IConfigFeatureName,
  IAppConfig,
  IConfigLoadQuery,
  IConfigState,
  IConfigCreators,
  IConfigSelectors
>;
```

**Feature Token** (`config.feature.ts`):

```typescript
export const CONFIG_FEATURE_TOKEN = createFeatureToken(featureName, () => {
  const singleFeatureFactory = inject(SINGLE_FEATURE_FACTORY_TOKEN);

  return singleFeatureFactory<
    IConfigFeatureName,
    IAppConfig,
    IConfigLoadQuery,
    IConfigState,
    IConfigCreators
  >({
    featureName,
    initialState,
  });
});
```

---

## Naming Conventions

### Feature Names

Define all feature names in `common/feature-names/`:

```typescript
// entity-feature-names.ts
const entityFeatureNames = {
  users: "users",
  products: "products",
  orders: "orders",
} as const;

// single-feature-names.ts
const singleFeatureNames = {
  config: "config",
  session: "session",
  theme: "theme",
} as const;
```

### File Naming

| Pattern      | Example              |
| ------------ | -------------------- |
| Feature file | `users.feature.ts`   |
| Creators     | `users.creators.ts`  |
| Reducer      | `users.reducer.ts`   |
| Selectors    | `users.selectors.ts` |
| Effects      | `users.effects.ts`   |
| Facade       | `users.facade.ts`    |
| Service      | `users.service.ts`   |
| Types        | `iusers-feature.ts`  |

### Type Naming

| Pattern           | Example                |
| ----------------- | ---------------------- |
| Feature interface | `IUsersFeature`        |
| Feature name type | `IUsersFeatureName`    |
| Load query type   | `IUsersLoadQuery`      |
| Extra state       | `IUsersExtraState`     |
| Extra creators    | `IUsersExtraCreators`  |
| Extra selectors   | `IUsersExtraSelectors` |
| Full creators     | `IUsersCreators`       |
| Full selectors    | `IUsersSelectors`      |

---

## Registration

### 1. Add Feature Name

Add the unique string key to the appropriate file in `common/feature-names/`.

```typescript
// common/feature-names/entity-feature-names.ts
const entityFeatureNames = {
  // ... existing
  newFeature: "newFeature",
} as const;
```

### 2. Register in Feature States

Update `feature-states.ts` to map the name to the token and effects.

```typescript
// feature-states.ts
const _featureEffectsByName = {
  [entityFeatureNames.users]: [UsersEffects],
};

const entityFeatureTokensByName = {
  [entityFeatureNames.users]: USERS_FEATURE_TOKEN,
};
```

### 3. Export from Public API

```typescript
// public-api.ts
export { UsersFacade } from "./features";
```

---

## Base Classes Hierarchy

```
BaseFacade<TFeatureName, TState, TCreators, TSelectors>
├── EntityFacade<TFeatureName, TEntity, TLoadQuery, TExtraState, TCreators, TSelectors>
└── SingleFacade<TFeatureName, TEntity, TLoadQuery, TState, TCreators, TSelectors>

BaseEffects<TFeatureName, TState, TCreators, TSelectors>
├── EntityEffects<...>
└── SingleEffects<...>

BaseService
├── EntityService<TEntity, TLoadQuery>
└── SingleEntityService<TEntity, TLoadQuery>
```

---

## Checklist for New Features

### Entity Feature

- [ ] Add feature name to `entity-feature-names.ts`
- [ ] Create `i{feature}-feature.ts` with all type definitions
- [ ] Create `{feature}.creators.ts` for extra actions
- [ ] Create `{feature}.reducer.ts` for extra reducer cases
- [ ] Create `{feature}.selectors.ts` for extra selectors
- [ ] Create `{feature}.feature.ts` with feature token
- [ ] Create `{feature}.effects.ts` extending `EntityEffects`
- [ ] Create `{feature}.facade.ts` extending `EntityFacade`
- [ ] Create `{feature}.service.ts` extending `EntityService`
- [ ] Create `index.ts` and `public-api.ts` exports
- [ ] Register in `feature-states.ts`
- [ ] Export facade from `public-api.ts`

### Single Feature

- [ ] Add feature name to `single-feature-names.ts`
- [ ] Create `i{feature}-feature.ts` with all type definitions
- [ ] Create `{feature}.feature.ts` with feature token
- [ ] Create `{feature}.effects.ts` extending `SingleEffects`
- [ ] Create `{feature}.facade.ts` extending `SingleFacade`
- [ ] Create `{feature}.service.ts` extending `SingleEntityService`
- [ ] Create `index.ts` and `public-api.ts` exports
- [ ] Register in `feature-states.ts`
- [ ] Export facade from `public-api.ts`
