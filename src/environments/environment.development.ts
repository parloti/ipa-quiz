import type { FirebaseOptions } from 'firebase/app';

export const environment: {
  firebaseConfig: FirebaseOptions;
} = {
  firebaseConfig: {
    apiKey: 'apiKey',
    appId: 'appId',
    authDomain: 'authDomain',
    measurementId: 'measurementId',
    messagingSenderId: 'messagingSenderId',
    projectId: 'projectId',
    storageBucket: 'storageBucket',
  },
};
