import type {
  AwarenessDataset,
  AwarenessProgressRecord,
} from '../types/awareness';

const DB_NAME = 'vizag_aqua_awareness_v1';
const DB_VERSION = 1;
const STORE_NAME = 'progress';
const RECORD_ID = 'USER-AWARENESS-PROGRESS';
const FALLBACK_KEY = 'vizag_aqua_awareness_progress_v1';

export function createEmptyAwarenessProgress(): AwarenessProgressRecord {
  return {
    id: RECORD_ID,
    completedGuideIds: [],
    completedTopicIds: [],
    quizBestScores: {},
    reviewedMythIds: [],
    challengeStates: {},
    savedTipIds: [],
    updatedAt: new Date().toISOString(),
  };
}

function openAwarenessDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Unable to open awareness IndexedDB'));
  });
}

export async function fetchAwarenessDataset(): Promise<AwarenessDataset> {
  const url = `${import.meta.env.BASE_URL}data/aqua_awareness_v1.json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Unable to load Aqua Awareness educational dataset.');
  }
  return (await res.json()) as AwarenessDataset;
}

export async function loadAwarenessProgress(): Promise<AwarenessProgressRecord> {
  try {
    const db = await openAwarenessDb();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(RECORD_ID);
    const result = await new Promise<AwarenessProgressRecord | undefined>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result as AwarenessProgressRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result && result.id === RECORD_ID) {
      return { ...createEmptyAwarenessProgress(), ...result };
    }
  } catch {
    // Fallback to localStorage below if IndexedDB is restricted.
  }

  try {
    const raw = window.localStorage.getItem(FALLBACK_KEY);
    if (raw) {
      return { ...createEmptyAwarenessProgress(), ...(JSON.parse(raw) as Partial<AwarenessProgressRecord>) };
    }
  } catch {
    // Ignore storage parse issues.
  }

  return createEmptyAwarenessProgress();
}

export async function saveAwarenessProgress(record: AwarenessProgressRecord): Promise<void> {
  const stamped: AwarenessProgressRecord = {
    ...record,
    id: RECORD_ID,
    updatedAt: new Date().toISOString(),
  };

  try {
    const db = await openAwarenessDb();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(stamped);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Save fallback copy if IndexedDB is unavailable.
    try {
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(stamped));
    } catch {
      // Ignore quota errors.
    }
  }
}

export async function resetAwarenessProgress(): Promise<AwarenessProgressRecord> {
  const fresh = createEmptyAwarenessProgress();
  await saveAwarenessProgress(fresh);
  return fresh;
}
