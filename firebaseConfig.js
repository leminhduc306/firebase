// Firebase initialization and helpers
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Replace with your Firebase project config
export const firebaseConfig = {
  apiKey: 'AIzaSyB412W6L0wiGb7grNdttAlnnsQiUwAMmZI',
  authDomain: 'fir-duclm.firebaseapp.com',
  projectId: 'fir-duclm',
  storageBucket: 'fir-duclm.firebasestorage.app',
  messagingSenderId: '258641491735',
  appId: '1:258641491735:web:ce12add6022750b96a6952',
  measurementId: 'G-TXKTQQGRJL',
};

let app;
let auth;
let db;

export function getFirebaseApp() {
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirebaseAuth() {
  if (!auth) {
    // Use React Native persistence for Firebase Auth
    try {
      auth = initializeAuth(getFirebaseApp(), {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch (e) {
      // If already initialized, fallback to getAuth
      auth = getAuth(getFirebaseApp());
    }
  }
  return auth;
}

export function getFirebaseDb() {
  if (!db) {
    db = getFirestore(getFirebaseApp());
  }
  return db;
}


