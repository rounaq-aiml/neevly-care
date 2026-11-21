/** Real reviews only: visitors email a review for verification; the owner approves it behind a passcode. */
import { fromB64, PBKDF2_ITERATIONS, toB64 } from "./crypto";

export const REVIEW_EMAIL = "neevly.care@hotmail.com";
export const REVIEW_KINDS = ["Family", "Caregiver", "Doctor"] as const;
export type ReviewKind = (typeof REVIEW_KINDS)[number];

export const REVIEW_LIMITS = { name: 60, role: 60, place: 60, quote: 600 } as const;
export const REVIEW_PASSCODE_MIN = 6;

export interface ReviewDraft {
  name: string;
  role: string;
  place: string;
  kind: ReviewKind;
  quote: string;
}

export interface ApprovedReview extends ReviewDraft {
  id: string;
  visible: boolean;
}

export function reviewProblems(d: ReviewDraft): string[] {
  const out: string[] = [];
  if (!d.name.trim()) out.push("Add your name");
  if (d.quote.trim().length < 20) out.push("Write at least 20 characters");
  return out;
}

export function reviewEmailBody(d: ReviewDraft): string {
  return [
    "Please verify and publish my Neevly review.",
    "",
    `Name: ${d.name.trim()}`,
    `Role: ${d.role.trim() || "-"}`,
    `City: ${d.place.trim() || "-"}`,
    `Type: ${d.kind}`,
    "Review:",
    d.quote.trim(),
    "",
    "I confirm this review is genuine and Neevly may publish it with my first name, role and city.",
  ].join("\n");
}

/** mailto: link that opens the visitor's email app with the review ready to send. */
export function reviewMailto(d: ReviewDraft): string {
  const subject = `Neevly review for verification — ${d.name.trim()}`;
  return `mailto:${REVIEW_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(reviewEmailBody(d))}`;
}

/** Reads a review back out of a pasted verification email. */
export function parseReviewEmail(text: string): Partial<ReviewDraft> {
  const field = (label: string) => {
    const m = new RegExp(`^\\s*${label}:\\s*(.*)$`, "mi").exec(text);
    const v = m?.[1]?.trim() ?? "";
    return v === "-" ? "" : v;
  };
  const out: Partial<ReviewDraft> = {};
  const name = field("Name");
  if (name) out.name = name.slice(0, REVIEW_LIMITS.name);
  const role = field("Role");
  if (role) out.role = role.slice(0, REVIEW_LIMITS.role);
  const place = field("City");
  if (place) out.place = place.slice(0, REVIEW_LIMITS.place);
  const kind = field("Type");
  if ((REVIEW_KINDS as readonly string[]).includes(kind)) out.kind = kind as ReviewKind;
  const q = /^\s*Review:\s*\n([\s\S]*?)(?:\n\s*\n|\n\s*I confirm|$)/im.exec(text);
  if (q?.[1]?.trim()) out.quote = q[1].trim().slice(0, REVIEW_LIMITS.quote);
  return out;
}

export function sanitizeReviews(raw: unknown): ApprovedReview[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 200).flatMap((r) => {
    const x = (r ?? {}) as Record<string, unknown>;
    const s = (v: unknown, n: number) => String(v ?? "").slice(0, n);
    const kind = s(x["kind"], 20);
    const out: ApprovedReview = {
      id: s(x["id"], 40),
      name: s(x["name"], REVIEW_LIMITS.name),
      role: s(x["role"], REVIEW_LIMITS.role),
      place: s(x["place"], REVIEW_LIMITS.place),
      kind: (REVIEW_KINDS as readonly string[]).includes(kind) ? (kind as ReviewKind) : "Family",
      quote: s(x["quote"], REVIEW_LIMITS.quote),
      visible: x["visible"] !== false,
    };
    return out.id && out.name && out.quote ? [out] : [];
  });
}

/* ---------- Manage Reviews passcode (hashed with PBKDF2, never stored in clear) ---------- */

export interface PasscodeLock {
  salt: string;
  hash: string;
  iter: number;
}

async function hashPasscode(passcode: string, salt: Uint8Array, iter: number): Promise<string> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(passcode), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: salt as BufferSource, iterations: iter, hash: "SHA-256" }, base, 256);
  return toB64(new Uint8Array(bits));
}

export async function createPasscodeLock(passcode: string, iter = PBKDF2_ITERATIONS): Promise<PasscodeLock> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt: toB64(salt), hash: await hashPasscode(passcode, salt, iter), iter };
}

export async function checkPasscode(lock: PasscodeLock, passcode: string): Promise<boolean> {
  return (await hashPasscode(passcode, fromB64(lock.salt), lock.iter)) === lock.hash;
}
