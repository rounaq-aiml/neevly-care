/** On-device saving in this browser (local storage + IndexedDB for report files). Never sent anywhere. */
import { isEncryptedBlob, type EncryptedBlob } from "./crypto";
import { sanitizeMember, type Member } from "./model";
import { sanitizeReviews, type ApprovedReview, type PasscodeLock } from "./reviews";

const KEYS = {
  members: "neevly.members.v1",
  vault: "neevly.vault.v1",
  seniorXl: "neevly.seniorXl",
  reviews: "neevly.reviews.v1",
  reviewsLock: "neevly.reviewsLock.v1",
} as const;

function read(key: string): unknown {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — the backup file is the fallback */
  }
}

/* ---------- Report scans & PDFs (IndexedDB: too large for local storage) ---------- */

const DB_NAME = "neevly-files";
const STORE = "reports";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const req = run(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).finally(() => db.close());
}

export const reportFiles = {
  save: (id: string, file: Blob) => tx("readwrite", (s) => s.put(file, id)),
  load: async (id: string): Promise<Blob | null> => ((await tx("readonly", (s) => s.get(id))) as Blob | undefined) ?? null,
  remove: (id: string) => tx("readwrite", (s) => s.delete(id)),
  listIds: async (): Promise<string[]> => (await tx("readonly", (s) => s.getAllKeys())).map(String),
  /** Deletes stored files no history entry points to any more. */
  prune: async (keep: Set<string>) => {
    for (const id of await reportFiles.listIds()) if (!keep.has(id)) await reportFiles.remove(id);
  },
};

export const storage = {
  loadMembers: (): Member[] | null => {
    const v = read(KEYS.members);
    return Array.isArray(v) ? v.map(sanitizeMember) : null;
  },
  saveMembers: (m: Member[]) => write(KEYS.members, m),
  loadVault: (): EncryptedBlob | null => {
    const v = read(KEYS.vault);
    return isEncryptedBlob(v) ? v : null;
  },
  saveVault: (b: EncryptedBlob | null) => write(KEYS.vault, b),
  loadSeniorXl: () => read(KEYS.seniorXl) === true,
  saveSeniorXl: (on: boolean) => write(KEYS.seniorXl, on),
  loadReviews: (): ApprovedReview[] => sanitizeReviews(read(KEYS.reviews)),
  saveReviews: (r: ApprovedReview[]) => write(KEYS.reviews, r),
  loadReviewsLock: (): PasscodeLock | null => {
    const v = read(KEYS.reviewsLock) as PasscodeLock | null;
    return v && typeof v.salt === "string" && typeof v.hash === "string" && typeof v.iter === "number" ? v : null;
  },
  saveReviewsLock: (l: PasscodeLock | null) => write(KEYS.reviewsLock, l),
};
