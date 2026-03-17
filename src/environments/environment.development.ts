import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  enableServiceWorker: false,
  firebaseConfig: {
    apiKey: 'apiKey',
    appId: 'appId',
    authDomain: 'authDomain',
    measurementId: 'measurementId',
    messagingSenderId: 'messagingSenderId',
    projectId: 'projectId',
    storageBucket: 'storageBucket',
  },
  serviceWorkerRegistrationStrategy: 'registerWhenStable:30000',
};
