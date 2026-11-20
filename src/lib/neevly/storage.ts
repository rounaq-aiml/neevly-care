/** On-device saving in this browser's local storage. Never sent anywhere. */
import { isEncryptedBlob, type EncryptedBlob } from "./crypto";
import { sanitizeMember, type Member } from "./model";

const KEYS = {
  members: "neevly.members.v1",
  vault: "neevly.vault.v1",
  seniorXl: "neevly.seniorXl",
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
};
