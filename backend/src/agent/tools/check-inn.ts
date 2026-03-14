/**
 * Validation of Russian INN (taxpayer ID) and OGRN (registration number).
 * Algorithms per specs/002-inn-ogrn-validation.md
 */

export function validateInn(inn: string): boolean {
  const digits = inn.replace(/[\s-]/g, "");
  if (!/^\d+$/.test(digits)) return false;

  if (digits.length === 10) {
    const weights = [2, 4, 10, 3, 5, 9, 4, 6, 8];
    const n = digits.split("").map(Number);
    const check = weights.reduce((sum, w, i) => sum + w * n[i], 0) % 11 % 10;
    return check === n[9];
  }

  if (digits.length === 12) {
    const n = digits.split("").map(Number);
    const weights11 = [7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
    const check11 = weights11.reduce((sum, w, i) => sum + w * n[i], 0) % 11 % 10;
    if (check11 !== n[10]) return false;

    const weights12 = [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
    const check12 = weights12.reduce((sum, w, i) => sum + w * n[i], 0) % 11 % 10;
    return check12 === n[11];
  }

  return false;
}

export function validateOgrn(ogrn: string): boolean {
  const digits = ogrn.replace(/[\s-]/g, "");
  if (!/^\d+$/.test(digits)) return false;

  if (digits.length === 13) {
    const num = BigInt(digits.slice(0, 12));
    const remainder = Number(num % 11n);
    const check = remainder % 10;
    return check === Number(digits[12]);
  }

  if (digits.length === 15) {
    const num = BigInt(digits.slice(0, 14));
    const remainder = Number(num % 13n);
    const check = remainder % 10;
    return check === Number(digits[14]);
  }

  return false;
}

export interface ExtractedRequisite {
  type: "inn" | "ogrn";
  value: string;
  context: string;
}

const FALSE_POSITIVE_PATTERNS = [
  /(?:договор|контракт|счёт|счет|акт|приложение|дополнение|протокол|соглашение)\s*(?:№|#|N)\s*/i,
  /(?:от\s+\d{2}\.\d{2}\.\d{4}\s+№?\s*)/i,
];

export function extractRequisites(text: string): ExtractedRequisite[] {
  const results: ExtractedRequisite[] = [];
  // Match sequences of 10, 12, 13, or 15 digits
  const regex = /\b(\d{10,15})\b/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const value = match[1];
    const len = value.length;
    if (len !== 10 && len !== 12 && len !== 13 && len !== 15) continue;

    // Get surrounding context (50 chars before)
    const start = Math.max(0, match.index - 50);
    const contextBefore = text.slice(start, match.index);

    // Check for false positive patterns
    const isFalsePositive = FALSE_POSITIVE_PATTERNS.some((p) => p.test(contextBefore));
    if (isFalsePositive) continue;

    const contextEnd = Math.min(text.length, match.index + value.length + 30);
    const context = text.slice(start, contextEnd);

    if (len === 10 || len === 12) {
      if (validateInn(value)) {
        results.push({ type: "inn", value, context });
      }
    } else if (len === 13 || len === 15) {
      if (validateOgrn(value)) {
        results.push({ type: "ogrn", value, context });
      }
    }
  }

  return results;
}
