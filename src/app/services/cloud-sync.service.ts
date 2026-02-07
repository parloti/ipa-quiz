import { inject, Injectable } from '@angular/core';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import type { INormalizedState } from './state-normalization';

import { logCloudDiff } from './cloud-logger';
import { FirebaseService } from './firebase.service';
import { denormalizeState, normalizeState } from './state-normalization';

type AppState = Parameters<typeof normalizeState>[0];

type DiffRecord = Record<string, DiffValue>;

type DiffValue =
  | boolean
  | null
  | number
  | Record<string, unknown>
  | string
  | undefined
  | unknown[];

const arraysAreEqual = (arr1: unknown[], arr2: unknown[]): boolean =>
  arr1.length === arr2.length && JSON.stringify(arr1) === JSON.stringify(arr2);

const clone = <T>(value: T): T => {
  try {
    return structuredClone(value);
  } catch {
    return value;
  }
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const computeDiff = (
  prev: DiffRecord | undefined,
  next: DiffRecord,
): DiffRecord => {
  if (prev === void 0) {
    return clone(next);
  }

  if (prev === next) {
    return {};
  }

  if (!isObject(prev) || !isObject(next)) {
    return clone(next);
  }

  return computeObjectDiff(prev, next);
};

const computeKeyDiff = (prevVal: DiffValue, nextVal: DiffValue): DiffValue => {
  if (isObject(prevVal) && isObject(nextVal)) {
    const child = computeDiff(prevVal as DiffRecord, nextVal as DiffRecord);
    return Object.keys(child).length > 0 ? child : void 0;
  }
  if (Array.isArray(prevVal) && Array.isArray(nextVal)) {
    return arraysAreEqual(prevVal, nextVal) ? void 0 : clone(nextVal);
  }
  if (prevVal === nextVal) {
    return void 0;
  }
  return clone(nextVal);
};

const computeObjectDiff = (prev: DiffRecord, next: DiffRecord): DiffRecord => {
  const out: DiffRecord = {};
  const keys = new Set([...Object.keys(next), ...Object.keys(prev)]);

  for (const key of keys) {
    const diffValue = computeKeyDiff(prev[key], next[key]);
    if (diffValue !== void 0) {
      out[key] = diffValue;
    }
  }
  return out;
};

const denormalizeSafe = (data: INormalizedState): AppState | undefined => {
  try {
    return denormalizeState(data);
  } catch {
    return void 0;
  }
};

const hasChanges = (changes: DiffRecord): boolean =>
  Object.keys(changes).length > 0;

const persistChanges = async (
  db: object & ReturnType<FirebaseService['getFirestore']>,
  uid: string,
  changes: Record<string, unknown>,
): Promise<void> => {
  const userDoc = doc(db, 'users', uid);
  await setDoc(userDoc, changes, { merge: true });
};

/**
 * Minimal cloud sync service.
 *
 * Behavior:
 * - Normalizes state before syncing (strips static IVowel/IQuiz data)
 * - Keeps a copy of the last-sent normalized state and computes a deep diff
 * - Sends only the changed keys as a partial object to the server
 * - Static data (quiz metadata, vowel definitions) stays local and is never synced.
 */
// eslint-disable-next-line new-cap -- Angular decorators are factory calls.
@Injectable({ providedIn: 'root' })
export class CloudSyncService {
  private readonly firebaseService = inject(FirebaseService);

  private lastSentState: INormalizedState | undefined;

  private uid: string | undefined;

  /**
   * Clear the current user context for cloud sync.
   * @example
   * ```typescript
   * cloudSync.clearUser();
   * ```
   */
  public clearUser(): void {
    this.uid = void 0;
  }

  /**
   * Fetch the user's remote normalized state from Firestore and return a
   * denormalized `IState` suitable for restoring into the store.
   * @param uid Firebase user id.
   * @returns The denormalized state or void if unavailable.
   * @example
   * ```typescript
   * ```
   */
  public async fetchRemoteState(uid?: string): Promise<AppState | undefined> {
    const useUid = uid ?? this.uid;
    if (useUid === void 0 || useUid.length === 0) {
      return void 0;
    }
    const db = this.firebaseService.getFirestore();
    if (db === void 0) {
      return void 0;
    }

    try {
      return await this.fetchAndDenormalizeUserDoc(db, useUid);
    } catch {
      return void 0;
    }
  }

  /**
   * Set the current user context for cloud sync.
   * @param uid Firebase user id (uid).
   * @example
   * ```typescript
   * cloudSync.setUser('uid');
   * ```
   */
  public setUser(uid: string): void {
    this.uid = uid;
  }

  public async sync(state: AppState): Promise<void> {
    if (this.uid === void 0 || this.uid.length === 0) {
      return;
    }

    const result = this.computeChanges(state);
    if (result === void 0) {
      return;
    }

    const { changes, normalizedState } = result;
    this.logChanges(changes, normalizedState);
    await this.writeChangesToFirestore(changes);
    this.lastSentState = clone(normalizedState);
  }

  private cacheLastSentState(data: INormalizedState): void {
    try {
      this.lastSentState = clone(data);
    } catch {
      // ignore clone errors
    }
  }

  private computeChanges(
    state: AppState,
  ): undefined | { changes: DiffRecord; normalizedState: INormalizedState } {
    const normalizedState = normalizeState(state);
    const normalizedRecord = normalizedState as unknown as DiffRecord;
    const previousRecord = this.lastSentState as unknown as
      | DiffRecord
      | undefined;
    const changes = computeDiff(previousRecord, normalizedRecord);

    if (!hasChanges(changes)) {
      return void 0;
    }

    return { changes, normalizedState };
  }

  private async fetchAndDenormalizeUserDoc(
    db: object & ReturnType<FirebaseService['getFirestore']>,
    uid: string,
  ): Promise<AppState | undefined> {
    const userDocRef = doc(db, 'users', uid);
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      return void 0;
    }
    return this.processUserDocData(snap.data() as INormalizedState);
  }

  private logChanges(
    changes: DiffRecord,
    normalizedState: INormalizedState,
  ): void {
    try {
      logCloudDiff(
        this.constructor.name,
        changes,
        this.lastSentState,
        normalizedState,
      );
    } catch {
      // ignore logger errors
    }
  }

  private processUserDocData(data: INormalizedState): AppState | undefined {
    this.cacheLastSentState(data);
    return denormalizeSafe(data);
  }

  private async writeChangesToFirestore(
    changes: Record<string, unknown>,
  ): Promise<void> {
    const { uid } = this;
    if (uid === void 0 || uid.length === 0) {
      return;
    }
    const db = this.firebaseService.getFirestore();
    if (db === void 0) {
      return;
    }
    try {
      await persistChanges(db, uid, changes);
    } catch {
      // ignore write failures
    }
  }
}
