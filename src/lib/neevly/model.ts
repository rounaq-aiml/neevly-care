/**
 * Neevly data model and pure rules: family members, emergency profiles,
 * the household vault, WhatsApp/QR text and medicine refill links.
 * Nothing here touches the network or storage.
 */

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export interface Allergy {
  id: string;
  allergen: string;
  reaction: string;
}

export interface Medicine {
  id: string;
  name: string;
  dose: string;
  timing: string;
}

/** A scan or PDF attached to a history entry. The file itself lives in the browser (IndexedDB). */
export interface ReportRef {
  id: string;
  name: string;
  type: string;
  size: number;
}

export interface HistoryEntry {
  id: string;
  year: string;
  condition: string;
  hospital: string;
  doctor: string;
  reports: ReportRef[];
}

export const REPORT_MAX_BYTES = 8 * 1024 * 1024;
export const REPORTS_PER_ENTRY = 5;
export const REPORT_ACCEPT = "application/pdf,image/*";

export function isAcceptedReport(type: string, size: number): boolean {
  return (type === "application/pdf" || type.startsWith("image/")) && size > 0 && size <= REPORT_MAX_BYTES;
}

export interface Member {
  id: string;
  fullName: string;
  relation: string;
  bloodGroup: BloodGroup | "";
  emergencyContactName: string;
  emergencyContactPhone: string;
  address: string;
  allergies: Allergy[];
  conditions: string;
  history: HistoryEntry[];
  medicines: Medicine[];
}

export const VAULT_CATEGORIES = ["Wi-Fi", "Bank / Device Password", "Insurance Policy", "Private Note"] as const;
export type VaultCategory = (typeof VAULT_CATEGORIES)[number];

export interface VaultEntry {
  id: string;
  category: VaultCategory;
  label: string;
  secret: string;
  notes: string;
}

export const LIMITS = {
  name: 80,
  relation: 40,
  phone: 30,
  address: 240,
  allergen: 80,
  reaction: 160,
  conditions: 600,
  history: 1500,
  histYear: 12,
  histCondition: 160,
  histHospital: 100,
  histDoctor: 80,
  medName: 80,
  medDose: 60,
  medTiming: 80,
  vaultLabel: 80,
  vaultSecret: 300,
  vaultNotes: 1000,
} as const;

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function newMember(relation = ""): Member {
  return {
    id: uid(),
    fullName: "",
    relation,
    bloodGroup: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    address: "",
    allergies: [],
    conditions: "",
    history: [],
    medicines: [],
  };
}

export function newHistoryEntry(): HistoryEntry {
  return { id: uid(), year: "", condition: "", hospital: "", doctor: "", reports: [] };
}

function hist(year: string, condition: string, hospital: string, doctor: string): HistoryEntry {
  return { id: uid(), year, condition, hospital, doctor, reports: [] };
}

export function exampleFamily(): Member[] {
  return [
    {
      id: uid(),
      fullName: "Mr. X",
      relation: "Dad",
      bloodGroup: "B+",
      emergencyContactName: "Mr. Y (Son)",
      emergencyContactPhone: "+XXXX...",
      address: "XYZ_AA",
      allergies: [
        { id: uid(), allergen: "Penicillin", reaction: "Severe rash, throat swelling" },
        { id: uid(), allergen: "Sulfa drugs", reaction: "Hives" },
      ],
      conditions: "Type 2 diabetes, hypertension",
      history: [
        hist("2019", "Angioplasty (one stent)", "City Heart Hospital", "Dr. A"),
        hist("2022", "Cataract surgery, left eye", "Eye Care Centre", "Dr. B"),
      ],
      medicines: [
        { id: uid(), name: "Metformin 500mg", dose: "1 tablet", timing: "8:00 AM after breakfast" },
        { id: uid(), name: "Amlodipine 5mg", dose: "1 tablet", timing: "9:00 PM" },
        { id: uid(), name: "Ecosprin 75", dose: "1 tablet", timing: "After lunch" },
      ],
    },
    {
      id: uid(),
      fullName: "Mrs. X",
      relation: "Mom",
      bloodGroup: "O+",
      emergencyContactName: "Mr. Y (Son)",
      emergencyContactPhone: "+XXXX...",
      address: "XYZ_AA",
      allergies: [{ id: uid(), allergen: "Shellfish", reaction: "Breathing difficulty" }],
      conditions: "Hypothyroidism",
      history: [hist("2016", "Gallbladder removal", "General Hospital", "Dr. C")],
      medicines: [{ id: uid(), name: "Thyronorm 50mcg", dose: "1 tablet", timing: "Empty stomach, 6:30 AM" }],
    },
  ];
}

/** Display name for a member pill. */
export function memberLabel(m: Member, index: number): string {
  return m.relation.trim() || m.fullName.trim().split(/\s+/)[0] || `Member ${index + 1}`;
}

/** The household vault password is exactly 8 digits. */
export function isValidVaultPassword(pw: string): boolean {
  return /^\d{8}$/.test(pw);
}

/** 1-click refill: a Google search for the medicine, opened in a new tab. */
export function buyNowUrl(medicineName: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(`buy ${medicineName.trim()}`)}`;
}

function allergyLine(a: Allergy): string {
  return `${a.allergen.trim()}${a.reaction.trim() ? ` (${a.reaction.trim()})` : ""}`;
}

function filledAllergies(m: Member) {
  return m.allergies.filter((a) => a.allergen.trim());
}
function filledMeds(m: Member) {
  return m.medicines.filter((x) => x.name.trim());
}

/** History entries with any detail, oldest year first (undated entries last). */
export function historyTimeline(m: Member): HistoryEntry[] {
  return m.history
    .filter((h) => h.year.trim() || h.condition.trim() || h.hospital.trim() || h.doctor.trim())
    .map((h, i) => ({ h, i, y: parseInt(h.year.replace(/\D/g, "").slice(0, 4), 10) }))
    .sort((a, b) => (Number.isNaN(a.y) ? 1e9 : a.y) - (Number.isNaN(b.y) ? 1e9 : b.y) || a.i - b.i)
    .map((x) => x.h);
}

/** One line per history entry, e.g. "2019 Angioplasty — City Heart Hospital, Dr. A". */
export function historyLine(h: HistoryEntry): string {
  const where = [h.hospital.trim(), h.doctor.trim()].filter(Boolean).join(", ");
  const what = [h.year.trim(), h.condition.trim()].filter(Boolean).join(" ");
  return [what, where].filter(Boolean).join(" — ");
}

export function criticalAllergiesText(m: Member): string {
  const list = filledAllergies(m);
  return list.length ? list.map(allergyLine).join("; ") : "No known allergies";
}

/** Max bytes encoded into the QR so it stays easy to scan on a printed card. */
export const QR_MAX_BYTES = 1100;

function byteLength(s: string): number {
  return new TextEncoder().encode(s).length;
}

/**
 * Plain-text emergency profile for the QR code. Any phone camera shows it
 * without internet, an app or a PIN. History is trimmed last if space runs out.
 */
export function emergencyQrText(m: Member): { text: string; truncated: boolean } {
  const head = [
    "NEEVLY EMERGENCY HEALTH ID",
    `Name: ${m.fullName.trim() || "-"}`,
    `Blood group: ${m.bloodGroup || "Unknown"}`,
    `ALLERGIES: ${criticalAllergiesText(m)}`,
    `Emergency contact: ${[m.emergencyContactName.trim(), m.emergencyContactPhone.trim()].filter(Boolean).join(" ") || "-"}`,
    `Address: ${m.address.trim() || "-"}`,
    `Conditions: ${m.conditions.trim() || "-"}`,
    `Medicines: ${
      filledMeds(m)
        .map((x) => [x.name.trim(), x.dose.trim(), x.timing.trim()].filter(Boolean).join(" "))
        .join("; ") || "-"
    }`,
  ].join("\n");

  let text = head;
  let truncated = false;
  if (byteLength(head) > QR_MAX_BYTES) {
    truncated = true;
    text = head;
    while (byteLength(text + "…") > QR_MAX_BYTES) text = text.slice(0, -1);
    return { text: `${text}…`, truncated };
  }
  const history = historyTimeline(m).map(historyLine).join("; ");
  if (history) {
    const full = `${head}\nHistory: ${history}`;
    if (byteLength(full) <= QR_MAX_BYTES) {
      text = full;
    } else {
      truncated = true;
      let h = history;
      while (h && byteLength(`${head}\nHistory: ${h}…`) > QR_MAX_BYTES) h = h.slice(0, -1);
      text = h ? `${head}\nHistory: ${h}…` : head;
    }
  }
  return { text, truncated };
}

/** WhatsApp-formatted emergency summary (*bold*, _italic_). */
export function whatsappSummary(m: Member): string {
  const lines = [
    `*🩺 Emergency Health Card — ${m.fullName.trim() || "Family member"}*`,
    `*Blood group:* ${m.bloodGroup || "Unknown"}`,
    `*⚠️ Allergies:* ${criticalAllergiesText(m)}`,
  ];
  if (m.conditions.trim()) lines.push(`*Conditions:* ${m.conditions.trim()}`);
  const meds = filledMeds(m);
  if (meds.length) {
    lines.push("*Daily medicines:*");
    for (const x of meds) lines.push(`• ${[x.name.trim(), x.dose.trim(), x.timing.trim()].filter(Boolean).join(" — ")}`);
  }
  const contact = [m.emergencyContactName.trim(), m.emergencyContactPhone.trim()].filter(Boolean).join(" ");
  if (contact) lines.push(`*Emergency contact:* ${contact}`);
  if (m.address.trim()) lines.push(`*Address:* ${m.address.trim()}`);
  lines.push("", "_Kept privately on our device with Neevly_");
  return lines.join("\n");
}

/** Short, stable-looking card number from the member id. */
export function cardNumber(m: Member): string {
  let h = 0;
  for (const ch of m.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const n = String(h % 100000000).padStart(8, "0");
  return `NV-${n.slice(0, 4)}-${n.slice(4)}`;
}

/* ---------- Sanitising data read from storage or backups ---------- */

const str = (v: unknown, max: number) => String(v ?? "").slice(0, max);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export function sanitizeMember(raw: unknown): Member {
  const r = (raw ?? {}) as { [K in keyof Member]?: unknown };
  const bg = String(r.bloodGroup ?? "");
  return {
    id: str(r.id, 40) || uid(),
    fullName: str(r.fullName, LIMITS.name),
    relation: str(r.relation, LIMITS.relation),
    bloodGroup: (BLOOD_GROUPS as readonly string[]).includes(bg) ? (bg as BloodGroup) : "",
    emergencyContactName: str(r.emergencyContactName, LIMITS.name),
    emergencyContactPhone: str(r.emergencyContactPhone, LIMITS.phone),
    address: str(r.address, LIMITS.address),
    allergies: arr(r.allergies).slice(0, 50).map((a) => {
      const x = (a ?? {}) as { [K in keyof Allergy]?: unknown };
      return { id: str(x.id, 40) || uid(), allergen: str(x.allergen, LIMITS.allergen), reaction: str(x.reaction, LIMITS.reaction) };
    }),
    conditions: str(r.conditions, LIMITS.conditions),
    history: sanitizeHistory(r.history),
    medicines: arr(r.medicines).slice(0, 50).map((a) => {
      const x = (a ?? {}) as { [K in keyof Medicine]?: unknown };
      return {
        id: str(x.id, 40) || uid(),
        name: str(x.name, LIMITS.medName),
        dose: str(x.dose, LIMITS.medDose),
        timing: str(x.timing, LIMITS.medTiming),
      };
    }),
  };
}

export function sanitizeVaultEntries(raw: unknown): VaultEntry[] {
  return arr(raw).slice(0, 500).map((e) => {
    const x = (e ?? {}) as { [K in keyof VaultEntry]?: unknown };
    const cat = String(x.category ?? "");
    return {
      id: str(x.id, 40) || uid(),
      category: (VAULT_CATEGORIES as readonly string[]).includes(cat) ? (cat as VaultCategory) : "Private Note",
      label: str(x.label, LIMITS.vaultLabel),
      secret: str(x.secret, LIMITS.vaultSecret),
      notes: str(x.notes, LIMITS.vaultNotes),
    };
  });
}

/** Turns "2019 – Angioplasty" style lines from older saves into dated entries. */
function historyFromText(text: string): HistoryEntry[] {
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const m = /^(\d{4})\s*[–—:-]?\s*(.*)$/.exec(line);
      return hist(m ? m[1]! : "", (m ? m[2]! : line).slice(0, LIMITS.histCondition), "", "");
    });
}

export function sanitizeHistory(raw: unknown): HistoryEntry[] {
  if (typeof raw === "string") return historyFromText(raw.slice(0, LIMITS.history)).slice(0, 50);
  return arr(raw).slice(0, 50).map((e) => {
    const x = (e ?? {}) as { [K in keyof HistoryEntry]?: unknown };
    return {
      id: str(x.id, 40) || uid(),
      year: str(x.year, LIMITS.histYear),
      condition: str(x.condition, LIMITS.histCondition),
      hospital: str(x.hospital, LIMITS.histHospital),
      doctor: str(x.doctor, LIMITS.histDoctor),
      reports: arr(x.reports).slice(0, REPORTS_PER_ENTRY).flatMap((r) => {
        const y = (r ?? {}) as { [K in keyof ReportRef]?: unknown };
        const id = str(y.id, 40);
        if (!id) return [];
        return [{ id, name: str(y.name, 120) || "Report", type: str(y.type, 80), size: Number(y.size) || 0 }];
      }),
    };
  });
}

/** Every attached report id across the family, used to keep stored files in sync. */
export function reportIds(members: Member[]): Set<string> {
  return new Set(members.flatMap((m) => m.history.flatMap((h) => h.reports.map((r) => r.id))));
}
