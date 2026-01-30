import { inject, Injectable } from '@angular/core';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import type { State } from '../models/state';
import type { INormalizedState } from './state-normalization';

import { logCloudDiff } from './cloud-logger';
import { FirebaseService } from './firebase.service';
import { PhonemeSoundsService } from './phoneme-sounds.service';
import { denormalizeState, normalizeState } from './state-normalization';

/**
 * Minimal cloud sync service.
 *
 * Behavior:
 * - Normalizes state before syncing (strips static IVowel/IQuiz data)
 * - Keeps a copy of the last-sent normalized state and computes a deep diff
 * - Sends only the changed keys as a partial object to the server
 * - Static data (quiz metadata, vowel definitions) stays local and is never synced.
 */
@Injectable({ providedIn: 'root' })
export class CloudSyncService {
  private readonly firebaseService = inject(FirebaseService);

  private idToken: string | undefined;

  private lastSentState: INormalizedState | undefined;

  private readonly phonemeService = inject(PhonemeSoundsService);

  private uid: string | undefined;

  /**
   * Fetch the user's remote normalized state from Firestore and return a
   * denormalized `IState` suitable for restoring into the store.
   * @param uid
   * @example
   * ```typescript
   * ```
   */
  public async fetchRemoteState(
    uid?: string,
  ): Promise<import('../models/state').State | undefined> {
    const useUid = uid ?? this.uid;
    if (!useUid) {
      return undefined;
    }
    const db = this.firebaseService.getFirestore();
    if (!db) {
      return undefined;
    }

    try {
      return await this.fetchAndDenormalizeUserDoc(db, useUid);
    } catch (error) {
      console.warn('Failed to fetch remote state', error);
      return undefined;
    }
  }

  /**
   * Set the current user context for cloud sync.
   * @param uid Firebase user id (uid).
   * @param idToken Optional Firebase ID token for authenticated requests.
   * @example
   * ```typescript
   * ```
   */
  public setUser(uid: string, idToken?: string) {
    this.uid = uid;
    this.idToken = idToken;
  }

  async sync(state: State): Promise<void> {
    if (!this.uid) {
      return;
    }

    console.info('[CloudSync] preparing sync for', this.uid);

    const normalizedState = normalizeState(state);
    const changes = this.computeDiff(this.lastSentState, normalizedState);

    if (!this.hasChanges(changes)) {
      return;
    }

    this.logChanges(changes, normalizedState);
    await this.writeChangesToFirestore(changes);
    this.lastSentState = this.clone(normalizedState);
  }

  private arraysAreEqual(arr1: unknown[], arr2: unknown[]): boolean {
    return (
      arr1.length === arr2.length &&
      JSON.stringify(arr1) === JSON.stringify(arr2)
    );
  }

  private cacheLastSentState(data: INormalizedState): void {
    try {
      this.lastSentState = this.clone(data);
    } catch {
      // ignore clone errors
    }
  }

  private clone<T>(value: T): T {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      return value;
    }
  }

  private computeDiff(prev: any, next: any): any {
    if (prev === undefined) {
      // First time: send a shallow copy of the whole state
      return this.clone(next) ?? {};
    }

    if (prev === next) {
      return {};
    }

    if (!this.isObject(prev) || !this.isObject(next)) {
      return this.clone(next);
    }

    return this.computeObjectDiff(prev, next);
  }

  private computeKeyDiff(prevVal: unknown, nextVal: unknown): unknown {
    if (this.isObject(prevVal) && this.isObject(nextVal)) {
      const child = this.computeDiff(prevVal, nextVal);
      return child && Object.keys(child).length > 0 ? child : undefined;
    }
    if (Array.isArray(prevVal) && Array.isArray(nextVal)) {
      return this.arraysAreEqual(prevVal, nextVal)
        ? undefined
        : this.clone(nextVal);
    }
    return prevVal !== nextVal ? this.clone(nextVal) : undefined;
  }

  private computeObjectDiff(
    prev: Record<string, unknown>,
    next: Record<string, unknown>,
  ): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const keys = new Set([...Object.keys(next), ...Object.keys(prev)]);

    for (const key of keys) {
      const diffValue = this.computeKeyDiff(prev[key], next[key]);
      if (diffValue !== undefined) {
        out[key] = diffValue;
      }
    }
    return out;
  }

  private denormalizeSafe(data: INormalizedState): State | undefined {
    try {
      return denormalizeState(data);
    } catch (error) {
      console.warn('Failed to denormalize remote state', error);
      return undefined;
    }
  }

  private async fetchAndDenormalizeUserDoc(
    db: object & ReturnType<FirebaseService['getFirestore']>,
    uid: string,
  ): Promise<State | undefined> {
    const userDocRef = doc(db, 'users', uid);
    const snap = await getDoc(userDocRef);
    this.logFetchResult(uid, snap.exists());

    if (!snap.exists()) {
      return undefined;
    }
    return this.processUserDocData(snap.data() as INormalizedState);
  }

  private hasChanges(changes: unknown): boolean {
    return (
      changes !== null &&
      changes !== undefined &&
      Object.keys(changes as Record<string, unknown>).length > 0
    );
  }

  private isObject(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  private logChanges(
    changes: Record<string, unknown>,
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

  private logFetchResult(uid: string, exists: boolean): void {
    console.info('[CloudSync] fetched user doc', { exists, uid });
  }

  private async persistChanges(
    db: object & ReturnType<FirebaseService['getFirestore']>,
    uid: string,
    changes: Record<string, unknown>,
  ): Promise<void> {
    const userDoc = doc(db, 'users', uid);
    console.info('[CloudSync] writing changes for', uid, Object.keys(changes));
    await setDoc(userDoc, changes, { merge: true });
    console.info('[CloudSync] write complete for', uid);
  }

  private processUserDocData(data: INormalizedState): State | undefined {
    console.info('[CloudSync] user doc data keys', Object.keys(data ?? {}));
    if (!data) {
      return undefined;
    }
    this.cacheLastSentState(data);
    return this.denormalizeSafe(data);
  }

  private async writeChangesToFirestore(
    changes: Record<string, unknown>,
  ): Promise<void> {
    const db = this.uid ? this.firebaseService.getFirestore() : undefined;
    if (!db || !this.uid) {
      return;
    }
    try {
      await this.persistChanges(db, this.uid, changes);
    } catch (error) {
      console.warn('Cloud sync failed:', error);
    }
  }
}
