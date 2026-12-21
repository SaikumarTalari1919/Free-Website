export interface StoredParagraph {
  id: string;
  text: string;
  voiceId: string;
  preset: string;
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  title: string;
  mode: 'ai';
  paragraphs: StoredParagraph[];
  pauseSec: number;
  speed: number;
  audioDurationSec: number;
  audioBlob: Blob;
}

const DB_NAME = 'voxstudio_web_db_v1';
const DB_VERSION = 1;
const STORE_NAME = 'history';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function purgeExpiredHistory(): Promise<number> {
  const db = await openDb();
  const cutoff = Date.now() - SEVEN_DAYS_MS;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.openCursor();
    let deleted = 0;

    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor) return;
      const entry = cursor.value as HistoryEntry;
      if (!entry.createdAt || entry.createdAt < cutoff) {
        cursor.delete();
        deleted++;
      }
      cursor.continue();
    };
    tx.oncomplete = () => {
      db.close();
      resolve(deleted);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Cleanup failed'));
    };
  });
}

export async function saveHistoryEntry(entry: HistoryEntry): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Could not save history entry'));
    };
  });
}

export async function listHistoryEntries(): Promise<HistoryEntry[]> {
  await purgeExpiredHistory().catch(() => undefined);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const entries = (req.result as HistoryEntry[]) ?? [];
      entries.sort((a, b) => b.createdAt - a.createdAt);
      resolve(entries);
    };
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to read history'));
    };
  });
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete history entry'));
    };
  });
}

export async function clearAllHistory(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to clear history'));
    };
  });
}

/**
 * Checks whether the Kokoro ONNX model cache already contains downloaded files.
 */
export async function checkModelCacheStatus(): Promise<{ hasCachedModel: boolean; cacheNames: string[] }> {
  if (typeof caches === 'undefined') return { hasCachedModel: false, cacheNames: [] };
  try {
    const keys = await caches.keys();
    const matched: string[] = [];
    let hasOnnxFile = false;

    for (const key of keys) {
      if (key.includes('transformers') || key.includes('kokoro')) {
        const cache = await caches.open(key);
        const items = await cache.keys();
        if (items.length > 0) {
          matched.push(key);
          if (items.some((r) => r.url.toLowerCase().includes('.onnx') && r.url.toLowerCase().includes('kokoro'))) {
            hasOnnxFile = true;
          }
        }
      }
    }
    return { hasCachedModel: hasOnnxFile, cacheNames: matched };
  } catch {
    return { hasCachedModel: false, cacheNames: [] };
  }
}

/**
 * Removes cached Kokoro model & voice files from browser Cache Storage.
 */
export async function clearCachedModels(): Promise<void> {
  if (typeof caches === 'undefined') return;
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((k) => k.includes('transformers') || k.includes('kokoro'))
      .map((k) => caches.delete(k))
  );
}
