import type { FirebaseApp, FirebaseOptions } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

import { Injectable } from '@angular/core';
import { environment } from '@app/environments';
import { getApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private app: FirebaseApp | undefined;

  private auth: Auth | undefined;

  private db: Firestore | undefined;

  public getAuth(): Auth | undefined {
    if (this.auth !== void 0) {
      return this.auth;
    }

    const app = this.init();
    if (app === void 0) {
      return void 0;
    }

    try {
      this.auth = getAuth(app);
      this.connectAuthEmulatorIfConfigured();
      return this.auth;
    } catch {
      return void 0;
    }
  }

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
    const cfg = environment.firebaseConfig;
    if (cfg === void 0) {
      return void 0;
    }
    return this.initializeFirebaseApp(cfg);
  }

  private connectAuthEmulatorIfConfigured(): void {
    const { auth } = this;
    const emulator = environment.firebaseEmulators?.auth;

    if (auth === void 0 || emulator === void 0) {
      return;
    }

    connectAuthEmulator(auth, `http://${emulator.host}:${emulator.port}`, {
      disableWarnings: true,
    });
  }

  private connectFirestoreEmulatorIfConfigured(): void {
    const { db: database } = this;
    const emulator = environment.firebaseEmulators?.firestore;

    if (database === void 0 || emulator === void 0) {
      return;
    }

    connectFirestoreEmulator(database, emulator.host, emulator.port);
  }

  private initializeExistingApp(): FirebaseApp | undefined {
    this.app = this.tryGetExistingApp();
    if (this.app === void 0) {
      return void 0;
    }
    this.getAuth();
    this.initializeFirestore();
    return this.app;
  }

  private initializeFirebaseApp(cfg: FirebaseOptions): FirebaseApp | undefined {
    try {
      this.app = initializeApp(cfg);
      this.getAuth();
      this.initializeFirestore();
      return this.app;
    } catch {
      return this.initializeExistingApp();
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

    this.connectFirestoreEmulatorIfConfigured();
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
