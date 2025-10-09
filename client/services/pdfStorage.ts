export type StoredPdf = {
  id: string; // uuid
  name: string;
  createdAt: number;
  source: "upload" | "url";
  url?: string; // for remote URLs
  size?: number;
};

const DB_NAME = "ncert-revision-hub";
const STORE = "pdfs";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const os = db.createObjectStore(STORE, { keyPath: "id" });
        os.createIndex("createdAt", "createdAt");
      }
      if (!db.objectStoreNames.contains("pdf_blobs")) {
        db.createObjectStore("pdf_blobs");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function withStore<T>(
  mode: IDBTransactionMode,
  fn: (db: IDBDatabase, tx: IDBTransaction) => void,
): Promise<T> {
  return new Promise(async (resolve, reject) => {
    const db = await openDb();
    const tx = db.transaction([STORE, "pdf_blobs"], mode);
    tx.oncomplete = () => resolve(undefined as unknown as T);
    tx.onerror = () => reject(tx.error);
    fn(db, tx);
  });
}

export async function savePdfFile(file: File): Promise<StoredPdf> {
  const id = crypto.randomUUID();
  const meta: StoredPdf = {
    id,
    name: file.name,
    createdAt: Date.now(),
    source: "upload",
    size: file.size,
  };
  const arrayBuf = await file.arrayBuffer();
  await withStore<void>("readwrite", (_db, tx) => {
    const store = tx.objectStore(STORE);
    store.put(meta);
    const blobStore = tx.objectStore("pdf_blobs");
    blobStore.put(new Blob([arrayBuf], { type: "application/pdf" }), id);
  });
  return meta;
}

export async function savePdfFromUrl(
  url: string,
  name?: string,
): Promise<StoredPdf> {
  const id = crypto.randomUUID();
  const meta: StoredPdf = {
    id,
    name: name || url.split("/").pop() || "document.pdf",
    createdAt: Date.now(),
    source: "url",
    url,
  };
  await withStore<void>("readwrite", (_db, tx) => {
    const store = tx.objectStore(STORE);
    store.put(meta);
  });
  return meta;
}

export async function listPdfs(): Promise<StoredPdf[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE], "readonly");
    const store = tx.objectStore(STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredPdf[]).sort(
        (a, b) => b.createdAt - a.createdAt,
      );
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getPdfBlobUrl(id: string): Promise<string | null> {
  const db = await openDb();
  return new Promise((resolve) => {
    const tx = db.transaction(["pdf_blobs", STORE], "readonly");
    const blobStore = tx.objectStore("pdf_blobs");
    const metaStore = tx.objectStore(STORE);

    const metaReq = metaStore.get(id);
    metaReq.onsuccess = () => {
      const meta = metaReq.result as StoredPdf | undefined;
      if (!meta) return resolve(null);
      if (meta.source === "url" && meta.url) return resolve(meta.url);
      const req = blobStore.get(id);
      req.onsuccess = () => {
        const blob = req.result as Blob | undefined;
        if (!blob) return resolve(null);
        const url = URL.createObjectURL(blob);
        resolve(url);
      };
      req.onerror = () => resolve(null);
    };
    metaReq.onerror = () => resolve(null);
  });
}

export async function deletePdf(id: string): Promise<void> {
  await withStore<void>("readwrite", (_db, tx) => {
    tx.objectStore(STORE).delete(id);
    tx.objectStore("pdf_blobs").delete(id);
  });
}
