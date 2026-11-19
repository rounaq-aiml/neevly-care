/**
 * Neevly core: card templates, PIN rules, WhatsApp summary, and
 * browser-only link encoding. Everything here runs in the visitor's browser —
 * nothing is sent to a server. Card data lives in the URL fragment (#...),
 * which browsers never send in HTTP requests.
 */

export type TemplateId = "medicine" | "emergency" | "wifi" | "recipe";

export interface CardItem {
  label: string;
  detail: string;
}

export interface FamilyCard {
  template: TemplateId;
  title: string;
  items: CardItem[];
  largeText: boolean;
}

export interface TemplateDef {
  id: TemplateId;
  name: string;
  short: string;
  labelHint: string;
  detailHint: string;
  sample: Omit<FamilyCard, "largeText">;
}

export const TEMPLATES: Record<TemplateId, TemplateDef> = {
  medicine: {
    id: "medicine",
    name: "Daily Medicine Schedule",
    short: "Medicines",
    labelHint: "Medicine",
    detailHint: "Dose & time",
    sample: {
      template: "medicine",
      title: "Papa's Daily Medicines",
      items: [
        { label: "Metformin 500mg", detail: "1 tablet · 8:00 AM after breakfast" },
        { label: "Amlodipine 5mg", detail: "1 tablet · 9:00 PM" },
        { label: "Vitamin D3", detail: "Sunday morning, with milk" },
      ],
    },
  },
  emergency: {
    id: "emergency",
    name: "Emergency & Doctor Contacts",
    short: "Emergency",
    labelHint: "Name / role",
    detailHint: "Phone number",
    sample: {
      template: "emergency",
      title: "Emergency Contacts",
      items: [
        { label: "Dr. Mehta (family doctor)", detail: "+91 98300 11223" },
        { label: "Ambulance", detail: "102 / 108" },
        { label: "Anjali (daughter)", detail: "+91 98310 44556" },
      ],
    },
  },
  wifi: {
    id: "wifi",
    name: "Home & Wi-Fi Guest Card",
    short: "Home & Wi-Fi",
    labelHint: "What",
    detailHint: "Value",
    sample: {
      template: "wifi",
      title: "Welcome to Our Home",
      items: [
        { label: "Wi-Fi network", detail: "BagFamily_5G" },
        { label: "Wi-Fi password", detail: "tulsi-garden-42" },
        { label: "Gate code", detail: "1947#" },
      ],
    },
  },
  recipe: {
    id: "recipe",
    name: "Family Recipe Vault",
    short: "Recipes",
    labelHint: "Ingredient / step",
    detailHint: "Amount / note",
    sample: {
      template: "recipe",
      title: "Didima's Mishti Doi",
      items: [
        { label: "Full-cream milk", detail: "1 litre, reduced to half" },
        { label: "Jaggery (nolen gur)", detail: "4 tbsp, melted" },
        { label: "Set overnight", detail: "Clay pot, warm corner, 8 hrs" },
      ],
    },
  },
};

export const TEMPLATE_ORDER: TemplateId[] = ["medicine", "emergency", "wifi", "recipe"];

export const MAX_ITEMS = 12;

/** A family PIN is exactly four digits, 0–9. */
export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/** Unlocking requires the exact PIN that was set. */
export function pinMatches(setPin: string, attempt: string): boolean {
  return isValidPin(setPin) && setPin === attempt;
}

export function filledItems(card: FamilyCard): CardItem[] {
  return card.items.filter((i) => i.label.trim() || i.detail.trim());
}

/** Plain-text summary formatted for WhatsApp (*bold* headings). */
export function whatsappSummary(card: FamilyCard): string {
  const def = TEMPLATES[card.template];
  const title = card.title.trim() || def.name;
  const lines = filledItems(card).map((i) => {
    const label = i.label.trim();
    const detail = i.detail.trim();
    return `• ${label}${label && detail ? " — " : ""}${detail}`;
  });
  return [`*${title}*`, `_${def.name}_`, "", ...lines, "", "Shared privately via Neevly"].join(
    "\n",
  );
}

/* ---------- Link encoding (browser only, Web Crypto) ---------- */

const PBKDF2_ITERATIONS = 250_000;

function toB64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function sanitize(raw: unknown): FamilyCard {
  const r = (raw ?? {}) as Partial<FamilyCard>;
  const template: TemplateId = TEMPLATE_ORDER.includes(r.template as TemplateId)
    ? (r.template as TemplateId)
    : "medicine";
  const items = Array.isArray(r.items)
    ? r.items.slice(0, MAX_ITEMS).map((i) => ({
        label: String(i?.label ?? "").slice(0, 200),
        detail: String(i?.detail ?? "").slice(0, 400),
      }))
    : [];
  return {
    template,
    title: String(r.title ?? "").slice(0, 120),
    items,
    largeText: Boolean(r.largeText),
  };
}

/** Encodes a card into a fragment token. With a PIN, the card is AES-GCM encrypted. */
export async function encodeCard(card: FamilyCard, pin?: string): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(card));
  if (!pin) return `o.${toB64Url(json)}`;
  if (!isValidPin(pin)) throw new Error("PIN must be exactly 4 digits");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, salt);
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, json),
  );
  return `p.${toB64Url(salt)}.${toB64Url(iv)}.${toB64Url(ct)}`;
}

export function isLockedToken(token: string): boolean {
  return token.startsWith("p.");
}

export class WrongPinError extends Error {
  constructor() {
    super("That PIN doesn't match");
  }
}

/** Decodes a fragment token. Throws WrongPinError when the PIN is wrong or missing. */
export async function decodeCard(token: string, pin?: string): Promise<FamilyCard> {
  if (token.startsWith("o.")) {
    const bytes = fromB64Url(token.slice(2));
    return sanitize(JSON.parse(new TextDecoder().decode(bytes)));
  }
  if (token.startsWith("p.")) {
    const parts = token.split(".");
    if (parts.length !== 4) throw new Error("This link is incomplete");
    if (!pin || !isValidPin(pin)) throw new WrongPinError();
    const [, s = "", i = "", c = ""] = parts;
    const key = await deriveKey(pin, fromB64Url(s));
    try {
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: fromB64Url(i) as BufferSource },
        key,
        fromB64Url(c) as BufferSource,
      );
      return sanitize(JSON.parse(new TextDecoder().decode(plain)));
    } catch {
      throw new WrongPinError();
    }
  }
  throw new Error("This link isn't a Neevly card");
}
