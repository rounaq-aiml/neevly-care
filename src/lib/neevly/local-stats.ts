/**
 * Local-only usage counts. Plain numbers kept in this browser — never names,
 * conditions, file names, review text or anything else that was typed.
 */
export const STAT_KEYS = [
  "historyEntriesAdded",
  "reportAttachAttempts",
  "reportsSaved",
  "reportsRejected",
  "reviewSubmissions",
] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type LocalStats = Record<StatKey, number>;

export const STAT_LABELS: Record<StatKey, string> = {
  historyEntriesAdded: "Medical history entries added",
  reportAttachAttempts: "Report attach attempts",
  reportsSaved: "Reports saved",
  reportsRejected: "Reports rejected (wrong type or too large)",
  reviewSubmissions: "Review submissions sent",
};

export function emptyStats(): LocalStats {
  return Object.fromEntries(STAT_KEYS.map((k) => [k, 0])) as LocalStats;
}

export function sanitizeStats(raw: unknown): LocalStats {
  const out = emptyStats();
  const r = (raw ?? {}) as Record<string, unknown>;
  for (const k of STAT_KEYS) {
    const n = Number(r[k]);
    out[k] = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }
  return out;
}

export function bumpStat(stats: LocalStats, key: StatKey, by = 1): LocalStats {
  return { ...stats, [key]: stats[key] + Math.max(0, Math.floor(by)) };
}
