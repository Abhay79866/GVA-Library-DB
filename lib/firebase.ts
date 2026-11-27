import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  doc,
  getDocFromServer,
  type Firestore,
} from 'firebase/firestore';

const firebaseConfig: FirebaseOptions = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    'AIzaSyBCrYpW9EgfFHQYJY49suVhy_82o7rFIVA',
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    'gva-library-db.firebaseapp.com',
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'gva-library-db',
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    'gva-library-db.firebasestorage.app',
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '355485159494',
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    '1:355485159494:web:ed6cf1f5a582124b35ba47',
  measurementId:
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-K1BK9NQXZ8',
};

const rawDatabaseId = (process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '').trim();
const normalizedDatabaseId =
  !rawDatabaseId ||
  rawDatabaseId.toLowerCase() === 'default' ||
  rawDatabaseId.toLowerCase() === '(default)'
    ? undefined
    : rawDatabaseId;

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createFirestoreDb(): Firestore {
  if (typeof window === 'undefined') {
    return normalizedDatabaseId
      ? getFirestore(app, normalizedDatabaseId)
      : getFirestore(app);
  }
  try {
    return normalizedDatabaseId
      ? initializeFirestore(
          app,
          {
            experimentalForceLongPolling: true,
          },
          normalizedDatabaseId
        )
      : initializeFirestore(app, {
          experimentalForceLongPolling: true,
        });
  } catch {
    return normalizedDatabaseId
      ? getFirestore(app, normalizedDatabaseId)
      : getFirestore(app);
  }
}

export const db: Firestore = createFirestoreDb();
export const auth = getAuth(app);

export function getFirebaseDebugTarget() {
  return {
    projectId: firebaseConfig.projectId || 'gva-library-db',
    databaseId: normalizedDatabaseId || '(default)',
  };
}

let connectionTested = false;

export async function testConnection(): Promise<boolean> {
  if (typeof window === 'undefined') return true;
  if (connectionTested) return true;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn(
        'Firestore connection check reported offline state. Retrying automatically on active queries.'
      );
      return false;
    }
    return true;
  }
}
