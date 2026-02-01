import type { FirebaseApp, FirebaseOptions } from 'firebase/app';
import type { Firestore } from 'firebase/firestore';

import { Injectable } from '@angular/core';
import { getApp, initializeApp } from 'firebase/app';
import { enableIndexedDbPersistence, getFirestore } from 'firebase/firestore';

import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private app: FirebaseApp | undefined;

  private db: Firestore | undefined;

  getFirestore(): Firestore | undefined {
    if (this.db) {
      return this.db;
    }
    const app = this.init();
    if (!app) {
      return undefined;
    }
    try {
      this.db = getFirestore(app);
      return this.db;
    } catch {
      return undefined;
    }
  }

  init(): FirebaseApp | undefined {
    if (this.app) {
      return this.app;
    }
    const cfg = environment.firebaseConfig as FirebaseOptions | undefined;
    if (!cfg) {
      return undefined;
    }
    return this.initializeFirebaseApp(cfg);
  }

  private enablePersistence(): void {
    if (!this.db) {
      return;
    }
    try {
      enableIndexedDbPersistence(this.db).catch(() => {});
    } catch {
      // ignore
    }
  }

  private initializeFirebaseApp(cfg: FirebaseOptions): FirebaseApp | undefined {
    try {
      this.app = initializeApp(cfg);
      this.initializeFirestore();
      return this.app;
    } catch (error) {
      return this.tryGetExistingApp(error);
    }
  }

  private initializeFirestore(): void {
    try {
      this.db = getFirestore(this.app!);
      this.enablePersistence();
    } catch {
      // ignore
    }
  }

  private tryGetExistingApp(error: unknown): FirebaseApp | undefined {
    try {
      this.app = getApp();
      return this.app;
    } catch {
      console.warn('Firebase init failed', error);
      return undefined;
    }
  }
}
