/** Browser-only encryption for the household vault (Web Crypto: PBKDF2 + AES-GCM). */

export interface EncryptedBlob {
  v: 1;
  iter: number;
  salt: string;
  iv: string;
  ct: string;
}

export const PBKDF2_ITERATIONS = 310_000;

export function toB64(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function fromB64(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function deriveKey(password: string, salt: Uint8Array, iterations = PBKDF2_ITERATIONS) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export function newSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(16));
}

export async function encryptWithKey(key: CryptoKey, salt: Uint8Array, data: unknown, iter = PBKDF2_ITERATIONS): Promise<EncryptedBlob> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv as BufferSource },
      key,
      new TextEncoder().encode(JSON.stringify(data)),
    ),
  );
  return { v: 1, iter, salt: toB64(salt), iv: toB64(iv), ct: toB64(ct) };
}

export class WrongPasswordError extends Error {
  constructor() {
    super("That password doesn't match");
  }
}

export function isEncryptedBlob(x: unknown): x is EncryptedBlob {
  const b = x as EncryptedBlob;
  return !!b && b.v === 1 && typeof b.salt === "string" && typeof b.iv === "string" && typeof b.ct === "string" && typeof b.iter === "number";
}

/** Decrypts a blob; returns the data and the derived key so later saves skip re-deriving. */
export async function unlockBlob(blob: EncryptedBlob, password: string): Promise<{ data: unknown; key: CryptoKey; salt: Uint8Array }> {
  const salt = fromB64(blob.salt);
  const key = await deriveKey(password, salt, blob.iter);
  try {
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromB64(blob.iv) as BufferSource },
      key,
      fromB64(blob.ct) as BufferSource,
    );
    return { data: JSON.parse(new TextDecoder().decode(plain)), key, salt };
  } catch {
    throw new WrongPasswordError();
  }
}
