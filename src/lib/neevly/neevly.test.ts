import { describe, expect, it } from "vitest";

import { buildBackup, InvalidBackupError, parseBackup } from "./backup";
import { deriveKey, encryptWithKey, newSalt, unlockBlob, WrongPasswordError } from "./crypto";
import {
  BLOOD_GROUPS,
  buyNowUrl,
  emergencyQrText,
  exampleFamily,
  isValidVaultPassword,
  QR_MAX_BYTES,
  whatsappSummary,
} from "./model";

describe("Blood groups", () => {
  it("offers exactly the eight ABO/Rh groups", () => {
    expect([...BLOOD_GROUPS]).toEqual(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]);
  });
});

describe("Household vault password", () => {
  it("must be exactly 8 digits", () => {
    expect(isValidVaultPassword("12345678")).toBe(true);
    expect(isValidVaultPassword("1234567")).toBe(false);
    expect(isValidVaultPassword("123456789")).toBe(false);
    expect(isValidVaultPassword("1234abcd")).toBe(false);
  });

  it("opens only with the exact password", async () => {
    const salt = newSalt();
    const key = await deriveKey("20261120", salt, 1000);
    const blob = await encryptWithKey(key, salt, [{ label: "Home Wi-Fi", secret: "tulsi-42" }], 1000);
    expect(blob.ct).not.toContain("tulsi");
    await expect(unlockBlob(blob, "20261121")).rejects.toBeInstanceOf(WrongPasswordError);
    const { data } = await unlockBlob(blob, "20261120");
    expect(data).toEqual([{ label: "Home Wi-Fi", secret: "tulsi-42" }]);
  });
});

describe("Buy Now refill", () => {
  it("opens a Google search for the medicine name", () => {
    expect(buyNowUrl("Metformin 500mg")).toBe("https://www.google.com/search?q=buy%20Metformin%20500mg");
  });
});

describe("Emergency QR", () => {
  it("carries name, blood group and allergies with no PIN", () => {
    const [dad] = exampleFamily();
    const { text } = emergencyQrText(dad!);
    expect(text).toContain("Blood group: B+");
    expect(text).toContain("Penicillin");
    expect(text).toContain("Subrata Bag");
  });

  it("stays within the scannable size limit", () => {
    const [dad] = exampleFamily();
    const { text, truncated } = emergencyQrText({ ...dad!, history: "Surgery ".repeat(400) });
    expect(truncated).toBe(true);
    expect(new TextEncoder().encode(text).length).toBeLessThanOrEqual(QR_MAX_BYTES);
  });
});

describe("WhatsApp summary", () => {
  it("leads with blood group and allergies", () => {
    const [dad] = exampleFamily();
    const s = whatsappSummary(dad!);
    expect(s).toContain("*Blood group:* B+");
    expect(s).toContain("Penicillin (Severe rash, throat swelling)");
  });
});

describe(".neevly backup", () => {
  it("restores every family member", () => {
    const fam = exampleFamily();
    const restored = parseBackup(buildBackup(fam, null));
    expect(restored.members).toEqual(fam);
  });

  it("rejects files that aren't Neevly backups", () => {
    expect(() => parseBackup('{"hello":1}')).toThrow(InvalidBackupError);
    expect(() => parseBackup("not json")).toThrow(InvalidBackupError);
  });
});
