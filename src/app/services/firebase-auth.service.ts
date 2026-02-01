import type { User } from 'firebase/auth';

import { inject, Injectable } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { BehaviorSubject } from 'rxjs';

import type { Question } from '../models/question';

import {
  AppStore,
  enrichQuestionsWithSounds,
  QuestionsStore,
  QuizzesStore,
  SessionsStore,
} from '../state';
import { CloudSyncService } from './cloud-sync.service';
import { FirebaseService } from './firebase.service';
import { PhonemeSoundsService } from './phoneme-sounds.service';

/**
 * Lightweight Firebase Auth wrapper.
 * - Initializes Firebase (if configured)
 * - Provides `signInAnonymously()` for quick setup
 * - On auth change, sets `CloudSyncService` user context with uid and ID token.
 */
@Injectable({ providedIn: 'root' })
export class FirebaseAuthService {
  public readonly user$ = new BehaviorSubject<null | User>(null);

  private readonly appStore = inject(AppStore);

  private authInitialized = false;

  private readonly cloudSync = inject(CloudSyncService);

  private readonly firebaseService = inject(FirebaseService);

  private readonly phonemeSoundsService = inject(PhonemeSoundsService);

  init(): void {
    if (this.authInitialized) {
      return;
    }
    const app = this.firebaseService.init();
    if (!app) {
      return;
    }
    const auth = getAuth(app);
    onAuthStateChanged(auth, user => {
      void this.handleUser(user);
    });
    this.authInitialized = true;
  }

  async signInAnonymously(): Promise<void> {
    this.init();
    const app = this.firebaseService.init();
    if (!app) {
      return;
    }
    const auth = getAuth(app);
    await signInAnonymously(auth);
  }

  async signInWithEmail(email: string, pass: string): Promise<void> {
    this.init();
    const app = this.firebaseService.init();
    if (!app) {
      return;
    }
    const auth = getAuth(app);
    await signInWithEmailAndPassword(auth, email, pass);
  }

  async signInWithGoogle(): Promise<void> {
    this.init();
    const app = this.firebaseService.init();
    if (!app) {
      return;
    }
    const auth = getAuth(app);
    await signInWithPopup(auth, new GoogleAuthProvider());
  }

  async signOut(): Promise<void> {
    const app = this.firebaseService.init();
    if (!app) {
      return;
    }
    const auth = getAuth(app);
    await signOut(auth);
    this.cloudSync.setUser(undefined as any, undefined);
  }

  async signUpWithEmail(email: string, pass: string): Promise<void> {
    this.init();
    const app = this.firebaseService.init();
    if (!app) {
      return;
    }
    const auth = getAuth(app);
    await createUserWithEmailAndPassword(auth, email, pass);
  }

  private async enrichAndRestoreState(
    remote: import('../models/state').State,
  ): Promise<void> {
    const allQuestions: Question[] = Object.values(
      remote.questions ?? {},
    ).filter(
      (question): question is NonNullable<typeof question> =>
        question !== undefined,
    );
    if (allQuestions.length > 0) {
      await enrichQuestionsWithSounds(allQuestions, this.phonemeSoundsService);
    }
    console.info(
      '[FirebaseAuth] remote state fetched, dispatching restoreState',
    );
    this.appStore.restoreState(remote);
  }

  private async getIdTokenSafe(user: User): Promise<string | undefined> {
    try {
      return await user.getIdToken();
    } catch (error) {
      console.warn('Failed to obtain ID token for cloud sync', error);
      return undefined;
    }
  }

  private async handleUser(user: null | User) {
    this.user$.next(user);
    if (!user) {
      this.cloudSync.setUser(undefined as any, undefined);
      return;
    }

    const idToken = await this.getIdTokenSafe(user);

    console.info('[FirebaseAuth] detected user', {
      anonymous: user.isAnonymous,
      uid: user.uid,
    });

    await this.restoreRemoteStateIfExists(user.uid);

    // Now that we've attempted to restore remote state, enable cloud sync for this user
    try {
      this.cloudSync.setUser(user.uid, idToken);
    } catch {
      // setUser is simple, but ignore errors just in case
    }
  }

  private async restoreRemoteStateIfExists(uid: string): Promise<void> {
    try {
      console.info('[FirebaseAuth] attempting to fetch remote state for', uid);
      const remote = await this.cloudSync.fetchRemoteState(uid);
      if (!remote) {
        console.info('[FirebaseAuth] no remote state found for', uid);
        return;
      }
      await this.enrichAndRestoreState(remote);
    } catch (error) {
      console.warn('Failed to restore remote state', error);
    }
  }
}
