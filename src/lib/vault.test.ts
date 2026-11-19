import { describe, expect, it } from "vitest";

import {
  decodeCard,
  encodeCard,
  isLockedToken,
  isValidPin,
  pinMatches,
  WrongPinError,
  type FamilyCard,
} from "./vault";

const card: FamilyCard = {
  template: "medicine",
  title: "Papa's Daily Medicines",
  items: [{ label: "Metformin 500mg", detail: "8:00 AM" }],
  largeText: true,
};

describe("Family PIN", () => {
  it("accepts exactly four digits only", () => {
    expect(isValidPin("0429")).toBe(true);
    expect(isValidPin("123")).toBe(false);
    expect(isValidPin("12345")).toBe(false);
    expect(isValidPin("12a4")).toBe(false);
  });

  it("unlocks the preview only with the exact PIN", () => {
    expect(pinMatches("0429", "0429")).toBe(true);
    expect(pinMatches("0429", "0428")).toBe(false);
  });
});

describe("PIN-locked links", () => {
  it("opens with the exact PIN", async () => {
    const token = await encodeCard(card, "0429");
    expect(isLockedToken(token)).toBe(true);
    await expect(decodeCard(token, "0429")).resolves.toEqual(card);
  });

  it("refuses a wrong or missing PIN", async () => {
    const token = await encodeCard(card, "0429");
    await expect(decodeCard(token, "1111")).rejects.toBeInstanceOf(WrongPinError);
    await expect(decodeCard(token)).rejects.toBeInstanceOf(WrongPinError);
  });

  it("does not expose card text inside a locked link", async () => {
    const token = await encodeCard(card, "0429");
    const openToken = await encodeCard(card);
    expect(token).not.toContain(openToken.slice(2, 24));
  });

  it("opens unlocked links without a PIN", async () => {
    const token = await encodeCard(card);
    await expect(decodeCard(token)).resolves.toEqual(card);
  });
});
