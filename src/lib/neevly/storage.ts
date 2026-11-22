/** On-device saving in this browser (local storage + IndexedDB for report files). Never sent anywhere. */
import { isEncryptedBlob, type EncryptedBlob } from "./crypto";
import { sanitizeMember, type Member } from "./model";
import { bumpStat, sanitizeStats, type LocalStats, type StatKey } from "./local-stats";
import { sanitizeReviews, type ApprovedReview, type PasscodeLock } from "./reviews";

const KEYS = {
  members: "neevly.members.v1",
  vault: "neevly.vault.v1",
  seniorXl: "neevly.seniorXl",
  reviews: "neevly.reviews.v1",
  reviewsLock: "neevly.reviewsLock.v1",
  stats: "neevly.localStats.v1",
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

let askedPersist = false;

export const reportFiles = {
  save: async (id: string, file: Blob) => {
    // Ask the browser not to evict saved reports under storage pressure (best effort).
    if (!askedPersist) {
      askedPersist = true;
      void navigator.storage?.persist?.().catch(() => false);
    }
    // Store the bytes as a plain Blob so the file stays readable after the picker is gone.
    const blob = new Blob([await file.arrayBuffer()], { type: file.type });
    await tx("readwrite", (s) => s.put(blob, id));
  },
  has: async (id: string) => (await tx("readonly", (s) => s.count(id))) > 0,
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
  loadStats: (): LocalStats => sanitizeStats(read(KEYS.stats)),
  resetStats: () => write(KEYS.stats, null),
};

/** Adds to a local-only usage count (numbers only, never content). */
export function countLocally(key: StatKey, by = 1) {
  if (by > 0) write(KEYS.stats, bumpStat(storage.loadStats(), key, by));
}
