/** .neevly backup files: members in clear (they are open emergency data), vault stays encrypted. */
import { isEncryptedBlob, type EncryptedBlob } from "./crypto";
import { sanitizeMember, type Member } from "./model";

export const BACKUP_FORMAT = "neevly-family-backup";

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: 1;
  exportedAt: string;
  members: Member[];
  vault: EncryptedBlob | null;
}

export function buildBackup(members: Member[], vault: EncryptedBlob | null, now = new Date()): string {
  const b: Backup = { format: BACKUP_FORMAT, version: 1, exportedAt: now.toISOString(), members, vault };
  return JSON.stringify(b, null, 2);
}

export class InvalidBackupError extends Error {
  constructor(msg = "This file isn't a Neevly backup") {
    super(msg);
  }
}

export function parseBackup(text: string): { members: Member[]; vault: EncryptedBlob | null; exportedAt: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new InvalidBackupError();
  }
  const r = raw as Partial<Backup>;
  if (!r || r.format !== BACKUP_FORMAT || r.version !== 1 || !Array.isArray(r.members)) {
    throw new InvalidBackupError();
  }
  return {
    members: r.members.slice(0, 200).map(sanitizeMember),
    vault: isEncryptedBlob(r.vault) ? r.vault : null,
    exportedAt: String(r.exportedAt ?? ""),
  };
}

export function backupFilename(now = new Date()): string {
  return `neevly-family-backup-${now.toISOString().slice(0, 10)}.neevly`;
}
