import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  enableServiceWorker: true,
  firebaseConfig: {
    apiKey: 'AIzaSyAFDN_nVGHhAxiQAFSKYxeqIeI6xyBVF_s',
    appId: '1:33326350668:web:c88840af1599ca04fd4fe9',
    authDomain: 'ipa-quiz-83cb6.firebaseapp.com',
    measurementId: 'G-K6KZGBVETG',
    messagingSenderId: '33326350668',
    projectId: 'ipa-quiz-83cb6',
    storageBucket: 'ipa-quiz-83cb6.firebasestorage.app',
  },
  serviceWorkerRegistrationStrategy: 'registerWhenStable:30000',
};
