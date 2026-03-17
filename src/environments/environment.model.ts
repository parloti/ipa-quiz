import type { FirebaseOptions } from 'firebase/app';

interface AppEnvironment {
  enableServiceWorker: boolean;
  firebaseConfig?: FirebaseOptions;
  firebaseEmulators?: {
    auth?: FirebaseEmulatorTarget;
    firestore?: FirebaseEmulatorTarget;
  };
  serviceWorkerRegistrationStrategy: string;
}

interface FirebaseEmulatorTarget {
  host: string;
  port: number;
}

export type { AppEnvironment, FirebaseEmulatorTarget };
