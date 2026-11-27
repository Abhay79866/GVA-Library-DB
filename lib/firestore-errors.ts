import { auth, getFirebaseDebugTarget } from '@/lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function buildErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo = buildErrorInfo(error, operationType, path);
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const isPermissionRead =
    (operationType === OperationType.LIST || operationType === OperationType.GET) &&
    (code === 'permission-denied' ||
      errInfo.error.toLowerCase().includes('missing or insufficient permissions'));

  if (isPermissionRead) {
    console.warn('Firestore access requires published security rules:', JSON.stringify(errInfo));
  } else {
    console.error('Firestore Error: ', JSON.stringify(errInfo));
  }
  return errInfo;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify(errInfo));
}

export function withFirestoreTimeout<T>(promise: Promise<T>, ms = 20000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const target = getFirebaseDebugTarget();
      reject(
        new Error(
          `Database request timed out after ${Math.round(ms / 1000)}s (project "${target.projectId}", database "${target.databaseId}"). Please check your internet connection and verify Cloud Firestore is active.`
        )
      );
    }, ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export function formatFirestoreWriteError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();
  const target = getFirebaseDebugTarget();

  if (code === 'permission-denied' || lower.includes('missing or insufficient permissions')) {
    return 'Permission denied by Firestore rules. Please sign out and sign back in, or check project permissions.';
  }
  if (code === 'unauthenticated' || lower.includes('unauthenticated')) {
    return 'Your librarian session expired. Please sign in again and retry.';
  }
  if (code === 'not-found') {
    return `Record or Firestore database "${target.databaseId}" was not found on project "${target.projectId}".`;
  }
  if (code === 'failed-precondition') {
    return `Database precondition failed on "${target.projectId}" (${target.databaseId}). Verify required parent records exist.`;
  }
  if (code === 'unavailable' || lower.includes('offline')) {
    return 'Unable to reach Cloud Firestore right now. Check your network connection and try again.';
  }
  if (code === 'deadline-exceeded' || lower.includes('timed out')) {
    return rawMessage;
  }
  if (code === 'invalid-argument') {
    return `Invalid field value rejected by Firestore: ${rawMessage}`;
  }
  return code ? `${code}: ${rawMessage}` : rawMessage;
}
