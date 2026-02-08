import type { Question, State } from '@app/models';
import type { Auth, User } from 'firebase/auth';
import type { Subscription } from 'rxjs';

import { inject, Injectable as injectable } from '@angular/core';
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
import { defer, Observable, of, shareReplay, tap } from 'rxjs';

import { AppStore, enrichQuestionsWithSounds } from '@app/state';

import { CloudSyncService } from './cloud-sync.service';
import { FirebaseService } from './firebase.service';
import { PhonemeSoundsService } from './phoneme-sounds.service';

/**
 * Lightweight Firebase Auth wrapper.
 * - Initializes Firebase (if configured)
 * - Provides `signInAnonymously()` for quick setup
 * - On auth change, sets `CloudSyncService` user context with uid and ID token.
 */
@injectable({ providedIn: 'root' })
export class FirebaseAuthService {
  public readonly user$ = this.createAuthStateStream();

  private readonly appStore = inject(AppStore);

  private auth: Auth | undefined;

  private authStateSubscription: Subscription | undefined;

  private readonly cloudSync = inject(CloudSyncService);

  private readonly firebaseService = inject(FirebaseService);

  private readonly phonemeSoundsService = inject(PhonemeSoundsService);

  public init(): void {
    if (this.authStateSubscription !== void 0) {
      return;
    }
    if (this.getAuthInstance() === void 0) {
      return;
    }
    this.authStateSubscription = this.user$.subscribe();
  }

  public async signInAnonymously(): Promise<void> {
    this.init();
    const auth = this.getAuthInstance();
    if (auth === void 0) {
      return;
    }
    await signInAnonymously(auth);
  }

  public async signInWithEmail(email: string, pass: string): Promise<void> {
    this.init();
    const auth = this.getAuthInstance();
    if (auth === void 0) {
      return;
    }
    await signInWithEmailAndPassword(auth, email, pass);
  }

  public async signInWithGoogle(): Promise<void> {
    this.init();
    const auth = this.getAuthInstance();
    if (auth === void 0) {
      return;
    }
    await signInWithPopup(auth, new GoogleAuthProvider());
  }

  public async signOut(): Promise<void> {
    const auth = this.getAuthInstance();
    if (auth === void 0) {
      return;
    }
    await signOut(auth);
    this.cloudSync.clearUser();
  }

  public async signUpWithEmail(email: string, pass: string): Promise<void> {
    this.init();
    const auth = this.getAuthInstance();
    if (auth === void 0) {
      return;
    }
    await createUserWithEmailAndPassword(auth, email, pass);
  }

  private createAuthStateStream(): Observable<undefined | User> {
    return defer(() => {
      const auth = this.getAuthInstance();
      if (auth === void 0) {
        return of(void 0);
      }
      return new Observable<undefined | User>(subscriber => {
        const unsubscribe = onAuthStateChanged(
          auth,
          user => {
            subscriber.next(user);
          },
          error => {
            subscriber.error(error);
          },
        );
        return unsubscribe;
      });
    }).pipe(
      tap(user => {
        void this.handleUser(user);
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }

  private async enrichAndRestoreState(remote: State): Promise<void> {
    const allQuestions = Object.values(remote.questions).filter(
      (question): question is Question => question !== void 0,
    );
    if (allQuestions.length > 0) {
      await enrichQuestionsWithSounds(allQuestions, this.phonemeSoundsService);
    }
    this.appStore.restoreState(remote);
  }

  private getAuthInstance(): Auth | undefined {
    if (this.auth !== void 0) {
      return this.auth;
    }
    const app = this.firebaseService.init();
    if (app === void 0) {
      return void 0;
    }
    this.auth = getAuth(app);
    return this.auth;
  }

  private async handleUser(user: undefined | User): Promise<void> {
    if (user === void 0) {
      this.cloudSync.clearUser();
      return;
    }

    await this.restoreRemoteStateIfExists(user.uid);

    // Now that we've attempted to restore remote state, enable cloud sync for this user
    try {
      this.cloudSync.setUser(user.uid);
    } catch {
      // setUser is simple, but ignore errors just in case
    }
  }

  private async restoreRemoteStateIfExists(uid: string): Promise<void> {
    try {
      const remote = await this.cloudSync.fetchRemoteState(uid);
      if (remote === void 0) {
        return;
      }
      await this.enrichAndRestoreState(remote);
    } catch {
      // ignore restore failures
    }
  }
}
