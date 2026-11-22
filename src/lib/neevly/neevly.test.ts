import { describe, expect, it } from "vitest";

import { bumpStat, emptyStats, sanitizeStats, STAT_KEYS } from "./local-stats";
import { buildBackup, InvalidBackupError, parseBackup } from "./backup";
import { deriveKey, encryptWithKey, newSalt, unlockBlob, WrongPasswordError } from "./crypto";
import { parseReviewEmail, reviewMailto, checkPasscode, createPasscodeLock, type ReviewDraft } from "./reviews";
import {
  BLOOD_GROUPS,
  isAcceptedReport,
  sanitizeMember,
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
    expect(text).toContain("Mr. X");
  });

  it("stays within the scannable size limit", () => {
    const [dad] = exampleFamily();
    const { text, truncated } = emergencyQrText({
      ...dad!,
      history: Array.from({ length: 40 }, (_, i) => ({ id: `h${i}`, year: "2020", condition: "Major surgery ".repeat(6), hospital: "Hospital", doctor: "Dr. Z", reports: [] })),
    });
    expect(truncated).toBe(true);
    expect(new TextEncoder().encode(text).length).toBeLessThanOrEqual(QR_MAX_BYTES);
  });
});

describe("Sample card", () => {
  it("is anonymised", () => {
    const [dad] = exampleFamily();
    expect(dad!.fullName).toBe("Mr. X");
    expect(dad!.emergencyContactPhone).toBe("+XXXX...");
    expect(dad!.emergencyContactName).toBe("Mr. Y (Son)");
    expect(dad!.address).toBe("XYZ_AA");
  });
});

describe("Medical history timeline", () => {
  it("puts every dated entry with hospital and doctor into the QR", () => {
    const [dad] = exampleFamily();
    const { text } = emergencyQrText(dad!);
    expect(text).toContain("History: 2019 Angioplasty (one stent) — City Heart Hospital, Dr. A; 2022 Cataract surgery, left eye — Eye Care Centre, Dr. B");
  });

  it("turns older one-line-per-event history into dated entries", () => {
    const m = sanitizeMember({ fullName: "A", history: "2019 – Angioplasty\n2022 – Cataract surgery" });
    expect(m.history.map((h) => [h.year, h.condition])).toEqual([
      ["2019", "Angioplasty"],
      ["2022", "Cataract surgery"],
    ]);
  });

  it("accepts PDFs and photos up to 8 MB as reports", () => {
    expect(isAcceptedReport("application/pdf", 8 * 1024 * 1024)).toBe(true);
    expect(isAcceptedReport("image/jpeg", 1000)).toBe(true);
    expect(isAcceptedReport("application/pdf", 8 * 1024 * 1024 + 1)).toBe(false);
    expect(isAcceptedReport("text/plain", 1000)).toBe(false);
  });
});

describe("Reviews", () => {
  const draft: ReviewDraft = { name: "Asha K.", role: "Daughter", place: "Pune", kind: "Family", quote: "The card helped the ambulance team at once." };

  it("emails a review to neevly.care@hotmail.com for verification", () => {
    expect(reviewMailto(draft).startsWith("mailto:neevly.care@hotmail.com?subject=")).toBe(true);
  });

  it("reads the review back out of the verification email", () => {
    const body = decodeURIComponent(reviewMailto(draft).split("&body=")[1]!);
    expect(parseReviewEmail(body)).toEqual(draft);
  });

  it("Manage Reviews opens only with the exact passcode", async () => {
    const lock = await createPasscodeLock("neev-2026", 1000);
    expect(lock.hash).not.toContain("neev");
    expect(await checkPasscode(lock, "neev-2026")).toBe(true);
    expect(await checkPasscode(lock, "neev-2027")).toBe(false);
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

  it("carries attached report files", () => {
    const fam = exampleFamily();
    const restored = parseBackup(buildBackup(fam, null, [{ id: "r1", type: "application/pdf", data: "JVBERi0=" }]));
    expect(restored.reports).toEqual([{ id: "r1", type: "application/pdf", data: "JVBERi0=" }]);
  });

  it("rejects files that aren't Neevly backups", () => {
    expect(() => parseBackup('{"hello":1}')).toThrow(InvalidBackupError);
    expect(() => parseBackup("not json")).toThrow(InvalidBackupError);
  });
});

describe("Local-only usage counts", () => {
  it("counts history entries, report attempts and review submissions as plain numbers", () => {
    let st = emptyStats();
    st = bumpStat(st, "historyEntriesAdded");
    st = bumpStat(st, "reportAttachAttempts", 3);
    st = bumpStat(st, "reviewSubmissions");
    expect(st.historyEntriesAdded).toBe(1);
    expect(st.reportAttachAttempts).toBe(3);
    expect(st.reviewSubmissions).toBe(1);
  });

  it("never keeps anything but the known number fields", () => {
    const st = sanitizeStats({ historyEntriesAdded: 2, condition: "Angioplasty", reviewSubmissions: "Great app" });
    expect(Object.keys(st).sort()).toEqual([...STAT_KEYS].sort());
    expect(Object.values(st).every((v) => typeof v === "number")).toBe(true);
    expect(st.reviewSubmissions).toBe(0);
  });
});
