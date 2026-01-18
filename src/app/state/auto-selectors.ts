import {
  createFeatureSelector,
  createSelector,
  MemoizedSelector,
} from '@ngrx/store';

const selectorCache = new Map<string, MemoizedSelector<any, any>>();

export function createAutoSelectors<T extends object>(
  featureName: string,
): any {
  const featureSelector = createFeatureSelector<T>(featureName);

  const createProxy = (path: string[] = []): any =>
    new Proxy(
      {},
      {
        get(target, prop: string) {
          if (prop === 'get') {
            const cacheKey = `${featureName}.${path.join('.')}`;

            if (selectorCache.has(cacheKey)) {
              return selectorCache.get(cacheKey);
            }

            const newSelector = createSelector(featureSelector, (state: T) =>
              path.reduce((obj, key) => (obj as any)?.[key], state),
            );

            selectorCache.set(cacheKey, newSelector);
            return newSelector;
          }

          return createProxy([...path, prop]);
        },
      },
    );

  return createProxy();
}
