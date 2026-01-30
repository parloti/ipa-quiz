import type {
  RouterNavigatedAction,
  RouterNavigationAction,
} from '@ngrx/router-store';
import type { Action, ActionCreator } from '@ngrx/store';

import { ROUTER_NAVIGATED, ROUTER_NAVIGATION } from '@ngrx/router-store';

import type { AppRouterState } from './app-router.state';

type RouterNavigatedCreator = ActionCreator<
  RouterNavigatedType,
  (
    props: RouterNavigatedAction<AppRouterState>,
  ) => Action<RouterNavigatedType> & typeof props
>;
type RouterNavigatedType = typeof ROUTER_NAVIGATED;

/**
 * Strong type alias for {@link ROUTER_NAVIGATED}, should never be dispatched.
 */
export const APP_ROUTER_NAVIGATED = {
  type: ROUTER_NAVIGATED,
} as RouterNavigatedCreator;

type RouterNavigationCreator = ActionCreator<
  RouterNavigationType,
  (
    props: RouterNavigationAction<AppRouterState>,
  ) => Action<RouterNavigationType> & typeof props
>;
type RouterNavigationType = typeof ROUTER_NAVIGATION;

/**
 * Strong type alias for {@link ROUTER_NAVIGATION}, should never be dispatched.
 */
export const APP_ROUTER_NAVIGATION = {
  type: ROUTER_NAVIGATION,
} as RouterNavigationCreator;
