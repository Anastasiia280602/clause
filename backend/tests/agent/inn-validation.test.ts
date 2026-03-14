import { describe, it, expect } from "vitest";
import { validateInn, validateOgrn, extractRequisites } from "../../src/agent/tools/check-inn.js";

describe("validateInn", () => {
  describe("ИНН юрлица (10 цифр)", () => {
    it("validates Sberbank INN 7707083893", () => {
      expect(validateInn("7707083893")).toBe(true);
    });

    it("validates Gazprom INN 7736050003", () => {
      expect(validateInn("7736050003")).toBe(true);
    });

    it("rejects invalid INN 1234567890", () => {
      expect(validateInn("1234567890")).toBe(false);
    });

    it("rejects INN with wrong length", () => {
      expect(validateInn("12345")).toBe(false);
    });

    it("rejects non-numeric input", () => {
      expect(validateInn("abcdefghij")).toBe(false);
    });
  });

  describe("ИНН физлица (12 цифр)", () => {
    it("validates a known valid 12-digit INN", () => {
      // 500100732259 — valid INN per checksum
      expect(validateInn("500100732259")).toBe(true);
    });

    it("rejects 12-digit INN with wrong checksum", () => {
      expect(validateInn("123456789012")).toBe(false);
    });
  });

  describe("normalization", () => {
    it("handles INN with spaces", () => {
      expect(validateInn("7707 083 893")).toBe(true);
    });

    it("handles INN with dashes", () => {
      expect(validateInn("7707-083-893")).toBe(true);
    });
  });
});

describe("validateOgrn", () => {
  describe("ОГРН (13 цифр)", () => {
    it("validates Sberbank OGRN 1027700132195", () => {
      expect(validateOgrn("1027700132195")).toBe(true);
    });

    it("rejects invalid 13-digit OGRN", () => {
      expect(validateOgrn("1234567890123")).toBe(false);
    });
  });

  describe("ОГРНИП (15 цифр)", () => {
    it("validates a known valid 15-digit OGRNIP", () => {
      // 304500116000157 — valid OGRNIP
      expect(validateOgrn("304500116000157")).toBe(true);
    });

    it("rejects invalid 15-digit OGRNIP", () => {
      expect(validateOgrn("123456789012345")).toBe(false);
    });
  });

  it("rejects wrong length", () => {
    expect(validateOgrn("12345")).toBe(false);
  });
});

describe("extractRequisites", () => {
  it("extracts valid INN from text", () => {
    const text = "ИНН заказчика: 7707083893, КПП: 770701001";
    const results = extractRequisites(text);
    expect(results.some((r) => r.type === "inn" && r.value === "7707083893")).toBe(true);
  });

  it("extracts valid OGRN from text", () => {
    const text = "ОГРН: 1027700132195";
    const results = extractRequisites(text);
    expect(results.some((r) => r.type === "ogrn" && r.value === "1027700132195")).toBe(true);
  });

  it("does not extract contract numbers as INN", () => {
    const text = "Договор № 7707083893 от 01.01.2024";
    const results = extractRequisites(text);
    expect(results).toHaveLength(0);
  });

  it("does not extract numbers after счёт №", () => {
    const text = "счёт № 7707083893";
    const results = extractRequisites(text);
    expect(results).toHaveLength(0);
  });

  it("returns empty array for text without requisites", () => {
    const text = "Это обычный текст без каких-либо реквизитов.";
    const results = extractRequisites(text);
    expect(results).toHaveLength(0);
  });

  it("extracts multiple requisites from text", () => {
    const text = "Заказчик: ИНН 7707083893, ОГРН 1027700132195. Исполнитель: ИНН 7736050003.";
    const results = extractRequisites(text);
    expect(results.length).toBeGreaterThanOrEqual(3);
  });
});
