import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  enableServiceWorker: true,
  firebaseConfig: {
    apiKey: 'demo-api-key',
    appId: 'demo-app-id',
    authDomain: 'demo-ipa-quiz.firebaseapp.com',
    measurementId: 'demo-measurement-id',
    messagingSenderId: 'demo-messaging-sender-id',
    projectId: 'demo-ipa-quiz',
    storageBucket: 'demo-ipa-quiz.appspot.com',
  },
  firebaseEmulators: {
    auth: {
      host: '127.0.0.1',
      port: 9099,
    },
    firestore: {
      host: '127.0.0.1',
      port: 8080,
    },
  },
  serviceWorkerRegistrationStrategy: 'registerImmediately',
};
