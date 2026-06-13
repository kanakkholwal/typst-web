const DATABASE_NAME = 'kern-typst-editor';
const STORE_NAME = 'documents';
const DOCUMENT_KEY = 'active-document';
const PROJECT_KEY = 'active-project';

type DocumentRecord = {
  content: string;
  updatedAt: number;
};

let databasePromise: Promise<IDBDatabase> | null = null;

function getDatabase(): Promise<IDBDatabase> {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, 1);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('IndexedDB failed to open.'));
    });
  }

  return databasePromise;
}

export async function requestDurableStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) {
    return false;
  }

  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function loadStoredDocument(): Promise<string | null> {
  const database = await getDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(DOCUMENT_KEY);

    request.onsuccess = () => {
      const record = request.result as DocumentRecord | undefined;
      resolve(record?.content ?? null);
    };
    request.onerror = () => reject(request.error ?? new Error('Failed to read stored document.'));
  });
}

export async function saveDocument(content: string): Promise<void> {
  const database = await getDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put({ content, updatedAt: Date.now() } satisfies DocumentRecord, DOCUMENT_KEY);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Failed to save document.'));
  });
}

export async function saveProject(serialized: string): Promise<void> {
  const database = await getDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put({ content: serialized, updatedAt: Date.now() } satisfies DocumentRecord, PROJECT_KEY);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Failed to save project.'));
  });
}

export async function loadProject(): Promise<string | null> {
  const database = await getDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(PROJECT_KEY);

    request.onsuccess = () => {
      const record = request.result as DocumentRecord | undefined;
      resolve(record?.content ?? null);
    };
    request.onerror = () => reject(request.error ?? new Error('Failed to read stored project.'));
  });
}
