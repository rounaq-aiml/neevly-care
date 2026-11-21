/** .neevly backup files: members and report files in clear (open emergency data), vault stays encrypted. */
import { isEncryptedBlob, type EncryptedBlob } from "./crypto";
import { sanitizeMember, type Member } from "./model";

export const BACKUP_FORMAT = "neevly-family-backup";

/** A report scan/PDF carried inside a backup as base64. */
export interface BackupReport {
  id: string;
  type: string;
  data: string;
}

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: 1 | 2;
  exportedAt: string;
  members: Member[];
  vault: EncryptedBlob | null;
  reports?: BackupReport[];
}

export function buildBackup(members: Member[], vault: EncryptedBlob | null, reports: BackupReport[] = [], now = new Date()): string {
  const b: Backup = { format: BACKUP_FORMAT, version: 2, exportedAt: now.toISOString(), members, vault, reports };
  return JSON.stringify(b, null, 2);
}

export class InvalidBackupError extends Error {
  constructor(msg = "This file isn't a Neevly backup") {
    super(msg);
  }
}

export function parseBackup(text: string): {
  members: Member[];
  vault: EncryptedBlob | null;
  exportedAt: string;
  reports: BackupReport[];
} {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new InvalidBackupError();
  }
  const r = raw as Partial<Backup>;
  if (!r || r.format !== BACKUP_FORMAT || (r.version !== 1 && r.version !== 2) || !Array.isArray(r.members)) {
    throw new InvalidBackupError();
  }
  const reports = (Array.isArray(r.reports) ? r.reports : []).flatMap((x) =>
    x && typeof x.id === "string" && typeof x.data === "string"
      ? [{ id: x.id.slice(0, 40), type: String(x.type ?? "").slice(0, 80), data: x.data }]
      : [],
  );
  return {
    members: r.members.slice(0, 200).map(sanitizeMember),
    vault: isEncryptedBlob(r.vault) ? r.vault : null,
    exportedAt: String(r.exportedAt ?? ""),
    reports,
  };
}

export function backupFilename(now = new Date()): string {
  return `neevly-family-backup-${now.toISOString().slice(0, 10)}.neevly`;
}
