// Tiny IndexedDB wrapper that keeps uploaded gallery files in this browser.
// Swap these three functions for API calls when a backend/CMS is available;
// the gallery component only depends on their signatures.

export type StoredUpload = {
  id: string;
  type: "image" | "video";
  title: string;
  blob: Blob;
  createdAt: number;
};

const DB_NAME = "print-empire-gallery";
const STORE = "uploads";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = action(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadUploads(): Promise<StoredUpload[]> {
  try {
    const items = await run<StoredUpload[]>("readonly", (store) => store.getAll() as IDBRequest<StoredUpload[]>);
    return items.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return []; // Storage unavailable (e.g. private mode): gallery still works with the built-in items.
  }
}

export const saveUpload = (item: StoredUpload) => run("readwrite", (store) => store.put(item));
export const deleteUpload = (id: string) => run("readwrite", (store) => store.delete(id));
