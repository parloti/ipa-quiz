import type { FirebaseApp, FirebaseOptions } from 'firebase/app';
import type { Firestore } from 'firebase/firestore';

import { Injectable } from '@angular/core';
import { environment } from '@app/environments';
import { getApp, initializeApp } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

// eslint-disable-next-line new-cap -- Angular decorators are factory calls.
@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private app: FirebaseApp | undefined;

  private db: Firestore | undefined;

  public getFirestore(): Firestore | undefined {
    if (this.db !== void 0) {
      return this.db;
    }
    const app = this.init();
    if (app === void 0) {
      return void 0;
    }
    this.initializeFirestore();
    return this.db;
  }

  public init(): FirebaseApp | undefined {
    if (this.app !== void 0) {
      return this.app;
    }
    const cfg = environment.firebaseConfig as FirebaseOptions | undefined;
    if (cfg === void 0) {
      return void 0;
    }
    return this.initializeFirebaseApp(cfg);
  }

  private initializeFirebaseApp(cfg: FirebaseOptions): FirebaseApp | undefined {
    try {
      this.app = initializeApp(cfg);
      this.initializeFirestore();
      return this.app;
    } catch {
      return this.tryGetExistingApp();
    }
  }

  private initializeFirestore(): void {
    if (this.app === void 0) {
      return;
    }
    try {
      this.db = initializeFirestore(this.app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      try {
        this.db = getFirestore(this.app);
      } catch {
        // ignore
      }
    }
  }

  private tryGetExistingApp(): FirebaseApp | undefined {
    try {
      this.app = getApp();
      return this.app;
    } catch {
      return void 0;
    }
  }
}
