import {
  normalizeWorkspaceState,
  readFallbackWorkspace,
  writeFallbackWorkspace,
  type WorkspaceState,
} from "./workspace";

const DB_NAME = "markitdown";
const DB_VERSION = 1;
const STORE_NAME = "workspace";
const RECORD_KEY = "state";

const hasIndexedDb = (): boolean =>
  typeof window !== "undefined" && typeof window.indexedDB !== "undefined";

const openWorkspaceDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open IndexedDB"));
  });

/** Reads workspace state from IndexedDB, falling back to localStorage when IDB is unavailable. */
export const readWorkspaceFromDb = async (): Promise<WorkspaceState | null> => {
  if (!hasIndexedDb()) {
    return readFallbackWorkspace();
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openWorkspaceDb();
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error("Failed to read workspace"));
    });
    return normalizeWorkspaceState(raw);
  } catch {
    return readFallbackWorkspace();
  } finally {
    db?.close();
  }
};

/** Writes workspace state to IndexedDB, falling back to localStorage when IDB is unavailable. */
export const writeWorkspaceToDb = async (state: WorkspaceState): Promise<void> => {
  if (!hasIndexedDb()) {
    writeFallbackWorkspace(state);
    return;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openWorkspaceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error("Failed to write workspace"));
    });
  } catch {
    writeFallbackWorkspace(state);
  } finally {
    db?.close();
  }
};
