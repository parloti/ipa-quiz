import type { Question, State } from '@app/models';
import type { Auth, User } from 'firebase/auth';
import type { Subscription } from 'rxjs';

import { inject, Injectable } from '@angular/core';
import { AppStore, enrichQuestionsWithSounds } from '@app/state';
import {
  createUserWithEmailAndPassword,
  confirmPasswordReset as firebaseConfirmPasswordReset,
  verifyPasswordResetCode as firebaseVerifyPasswordResetCode,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { BehaviorSubject, defer, Observable, of, shareReplay, tap } from 'rxjs';

import { CloudSyncService } from './cloud-sync.service';
import { FirebaseService } from './firebase.service';
import { PhonemeSoundsService } from './phoneme-sounds.service';

const canUseProtectedAccountCapabilities = (user: User): boolean =>
  !user.isAnonymous && user.emailVerified;

const shouldClearProtectedStateForUser = (
  user: undefined | User,
): user is undefined =>
  user === void 0 || !canUseProtectedAccountCapabilities(user);
const authUnavailableMessage =
  'Authentication is currently unavailable. Please try again later.';

type RemoteStateFetchResult =
  | {
      didFail: false;
      state: State | undefined;
    }
  | {
      didFail: true;
      state: undefined;
    };
@Injectable({ providedIn: 'root' })
export class FirebaseAuthService {
  private readonly authStateReadySubject = new BehaviorSubject(false);

  public readonly authStateReady$ = this.authStateReadySubject.asObservable();

  public readonly user$ = this.createAuthStateStream();

  private readonly appStore = inject(AppStore);

  private auth: Auth | undefined;

  private authStateSubscription: Subscription | undefined;

  private readonly cloudSync = inject(CloudSyncService);

  private readonly firebaseService = inject(FirebaseService);

  private readonly phonemeSoundsService = inject(PhonemeSoundsService);

  private protectedAccountTransitionVersion = 0;

  public async confirmPasswordReset(
    code: string,
    nextPassword: string,
  ): Promise<void> {
    this.init();
    const auth = this.getRequiredAuthInstance();

    await firebaseConfirmPasswordReset(auth, code, nextPassword);
  }

  public getCurrentUser(): undefined | User {
    return this.getAuthInstance()?.currentUser ?? void 0;
  }

  public init(): void {
    if (this.authStateSubscription !== void 0) {
      return;
    }
    if (this.getAuthInstance() === void 0) {
      this.authStateReadySubject.next(true);
      return;
    }
    this.authStateSubscription = this.user$.subscribe();
  }

  public async sendCurrentUserVerificationEmail(): Promise<void> {
    const auth = this.getRequiredAuthInstance();
    const user = auth.currentUser ?? void 0;

    if (user === void 0) {
      return;
    }

    await sendEmailVerification(user);
  }

  public async sendPasswordResetEmail(email: string): Promise<void> {
    this.init();
    const auth = this.getRequiredAuthInstance();

    await sendPasswordResetEmail(auth, email);
  }

  public async signInAnonymously(): Promise<void> {
    this.init();
    const auth = this.getRequiredAuthInstance();

    await signInAnonymously(auth);
  }

  public async signInWithEmail(email: string, pass: string): Promise<void> {
    this.init();
    const auth = this.getRequiredAuthInstance();

    await signInWithEmailAndPassword(auth, email, pass);
  }

  public async signInWithGoogle(): Promise<void> {
    this.init();
    const auth = this.getRequiredAuthInstance();

    await signInWithPopup(auth, new GoogleAuthProvider());
  }

  public async signOut(): Promise<void> {
    const auth = this.getRequiredAuthInstance();

    await signOut(auth);
    this.clearProtectedAccountState();
  }

  public async signUpWithEmail(email: string, pass: string): Promise<void> {
    this.init();
    const auth = this.getRequiredAuthInstance();

    const credentials = await createUserWithEmailAndPassword(auth, email, pass);

    await sendEmailVerification(credentials.user);
  }

  public async verifyPasswordResetCode(
    code: string,
  ): Promise<string | undefined> {
    this.init();
    const auth = this.getRequiredAuthInstance();

    return firebaseVerifyPasswordResetCode(auth, code);
  }

  private beginProtectedAccountTransition(): number {
    this.protectedAccountTransitionVersion += 1;
    return this.protectedAccountTransitionVersion;
  }

  private clearProtectedAccountState(): void {
    this.appStore.clearProtectedState();
    this.cloudSync.clearUser();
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
            subscriber.next(user ?? void 0);
          },
          error => {
            subscriber.error(error);
          },
        );
        return unsubscribe;
      });
    }).pipe(
      tap(user => {
        this.authStateReadySubject.next(true);
        void this.handleUser(user);
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }

  private async enrichAndRestoreState(
    remote: State,
    transitionVersion: number,
  ): Promise<void> {
    const allQuestions = Object.values(remote.questions).filter(
      (question): question is Question => question !== void 0,
    );
    if (allQuestions.length > 0) {
      await enrichQuestionsWithSounds(allQuestions, this.phonemeSoundsService);
    }

    if (!this.isCurrentProtectedAccountTransition(transitionVersion)) {
      return;
    }

    this.appStore.restoreState(remote);
  }

  private async fetchRemoteStateIfExists(
    uid: string,
  ): Promise<RemoteStateFetchResult> {
    try {
      return {
        didFail: false,
        state: await this.cloudSync.fetchRemoteState(uid),
      };
    } catch {
      return {
        didFail: true,
        state: void 0,
      };
    }
  }

  private getAuthInstance(): Auth | undefined {
    if (this.auth !== void 0) {
      return this.auth;
    }

    this.auth = this.firebaseService.getAuth();
    return this.auth;
  }

  private getRequiredAuthInstance(): Auth {
    const auth = this.getAuthInstance();
    if (auth !== void 0) {
      return auth;
    }
    throw new Error(authUnavailableMessage);
  }

  private async handleUser(user: undefined | User): Promise<void> {
    const transitionVersion = this.beginProtectedAccountTransition();

    if (shouldClearProtectedStateForUser(user)) {
      this.clearProtectedAccountState();
      return;
    }

    await this.handleVerifiedUser(user, transitionVersion);
  }

  private async handleVerifiedUser(
    user: User,
    transitionVersion: number,
  ): Promise<void> {
    const remoteResult = await this.fetchRemoteStateIfExists(user.uid);

    if (!this.isCurrentProtectedAccountTransition(transitionVersion)) {
      return;
    }

    if (remoteResult.didFail) {
      this.clearProtectedAccountState();
      return;
    }

    await this.restoreVerifiedUserState(remoteResult.state, transitionVersion);

    if (!this.isCurrentProtectedAccountTransition(transitionVersion)) {
      return;
    }

    this.setCloudSyncUser(user.uid);
  }

  private isCurrentProtectedAccountTransition(version: number): boolean {
    return this.protectedAccountTransitionVersion === version;
  }

  private async restoreVerifiedUserState(
    state: State | undefined,
    transitionVersion: number,
  ): Promise<void> {
    if (state === void 0) {
      return;
    }
    await this.enrichAndRestoreState(state, transitionVersion);
  }

  private setCloudSyncUser(uid: string): void {
    try {
      this.cloudSync.setUser(uid);
    } catch {
      // setUser is simple, but ignore errors just in case
    }
  }
}
