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
  history: string;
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
    history: "",
    medicines: [],
  };
}

export function exampleFamily(): Member[] {
  return [
    {
      id: uid(),
      fullName: "Subrata Bag",
      relation: "Dad",
      bloodGroup: "B+",
      emergencyContactName: "Rounaq (son)",
      emergencyContactPhone: "+91 98310 44556",
      address: "14/2 Lake Gardens, Kolkata 700045",
      allergies: [
        { id: uid(), allergen: "Penicillin", reaction: "Severe rash, throat swelling" },
        { id: uid(), allergen: "Sulfa drugs", reaction: "Hives" },
      ],
      conditions: "Type 2 diabetes, hypertension",
      history: "2019 – Angioplasty (one stent), Apollo Kolkata\n2022 – Cataract surgery, left eye",
      medicines: [
        { id: uid(), name: "Metformin 500mg", dose: "1 tablet", timing: "8:00 AM after breakfast" },
        { id: uid(), name: "Amlodipine 5mg", dose: "1 tablet", timing: "9:00 PM" },
        { id: uid(), name: "Ecosprin 75", dose: "1 tablet", timing: "After lunch" },
      ],
    },
    {
      id: uid(),
      fullName: "Mitali Bag",
      relation: "Mom",
      bloodGroup: "O+",
      emergencyContactName: "Rounaq (son)",
      emergencyContactPhone: "+91 98310 44556",
      address: "14/2 Lake Gardens, Kolkata 700045",
      allergies: [{ id: uid(), allergen: "Shellfish", reaction: "Breathing difficulty" }],
      conditions: "Hypothyroidism",
      history: "2016 – Gallbladder removal",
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
  const history = m.history.trim();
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
    history: str(r.history, LIMITS.history),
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
