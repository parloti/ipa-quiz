import type { Signal } from '@angular/core';

import { effect, isDevMode, isSignal } from '@angular/core';

const LOG_ICON = '⚡️';
const LOG_TITLE = 'SIGNAL';
const LOG_COLOR = '#3b82f6';
const FACTORY_KEY = '\u0275fac';

type AngularFactory<T> = (...arguments_: unknown[]) => T;
type ComponentLike = object;
type Constructor<T> = new (...arguments_: unknown[]) => T;
type SignalRecord = Record<string, Signal<unknown>>;

const getLogger = (): Console | undefined =>
  typeof globalThis === 'undefined'
    ? void 0
    : (globalThis.console as Console | undefined);

const collectSignals = (component: ComponentLike): SignalRecord => {
  const signals: SignalRecord = {};
  for (const [key, value] of Object.entries(
    component as Record<string, unknown>,
  )) {
    if (isSignal(value)) {
      signals[key] = value;
    }
  }
  return signals;
};

const collectChanges = (
  signals: SignalRecord,
  previousValues: Map<string, unknown>,
): { key: string; value: unknown }[] => {
  const changes: { key: string; value: unknown }[] = [];
  for (const [key, signal] of Object.entries(signals)) {
    const value = signal();
    const previousValue = previousValues.get(key);
    if (value !== previousValue) {
      changes.push({ key, value });
    }
  }
  return changes;
};

const logChanges = (
  constructorName: string,
  changes: { key: string; value: unknown }[],
  previousValues: Map<string, unknown>,
): void => {
  const logger = getLogger();
  if (logger === void 0 || changes.length === 0) {
    return;
  }

  logger.groupCollapsed(
    `%c${LOG_ICON}${LOG_TITLE} %c${changes.length} Change(s) in ${constructorName}`,
    `color: ${LOG_COLOR}; font-weight: bold;`,
    'color: gray; font-weight: normal;',
  );

  for (const change of changes) {
    const previousValue = previousValues.get(change.key);
    logger.log(
      `%c${change.key}%c`,
      `color: ${LOG_COLOR}; font-weight: bold; border-left: 3px solid ${LOG_COLOR}; padding-left: 5px;`,
      'color: inherit;',
      { from: previousValue, to: change.value },
    );
    previousValues.set(change.key, change.value);
  }

  logger.groupEnd();
};

const wrapFactory = <T extends ComponentLike>(
  constructor: Constructor<T>,
  originalFactory: AngularFactory<T>,
): AngularFactory<T> =>
  function factory(...arguments_: unknown[]): T {
    const component = originalFactory(...arguments_);
    const signals = collectSignals(component);
    if (Object.keys(signals).length === 0) {
      return component;
    }

    const previousValues = new Map<string, unknown>();
    effect(() => {
      const changes = collectChanges(signals, previousValues);
      logChanges(constructor.name, changes, previousValues);
    });

    return component;
  };

const getFactory = <T extends ComponentLike>(
  constructor: Constructor<T>,
): AngularFactory<T> | undefined => {
  const constructorRecord = constructor as unknown as Record<string, unknown>;
  const maybeFactory = constructorRecord[FACTORY_KEY];
  return typeof maybeFactory === 'function'
    ? (maybeFactory as AngularFactory<T>)
    : void 0;
};

/**
 * Class Decorator to automatically log changes to all Signal properties in dev mode.
 * @returns The class decorator.
 * @example
 * ```typescript
 * ```
 */
export const logSignals = (): (<T extends ComponentLike>(
  constructor: Constructor<T>,
) => Constructor<T>) => {
  return function decorator<T extends ComponentLike>(
    constructor: Constructor<T>,
  ): Constructor<T> {
    if (!isDevMode()) {
      return constructor;
    }

    const originalFactory = getFactory(constructor);
    if (originalFactory === void 0) {
      return constructor;
    }

    const constructorRecord = constructor as unknown as Record<string, unknown>;
    constructorRecord[FACTORY_KEY] = wrapFactory(constructor, originalFactory);
    return constructor;
  };
};
