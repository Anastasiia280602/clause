/**
 * Orchestrates full requisite checking for a document:
 * extraction, checksum validation, DaData verification, grouping by party.
 */

import { extractRequisites, validateInn, validateOgrn } from "./check-inn.js";

export interface DaDataCompanyResult {
  name: { full_with_opf: string; short_with_opf: string };
  address: { value: string };
  management?: { name: string; post: string };
  state: { status: string; actuality_date: number };
  ogrn: string;
  kpp: string;
}

export interface DaDataBankResult {
  name: { payment: string };
  correspondent_account: string;
  state: { status: string };
}

// DaData stubs — will be replaced when services/dadata.ts is created
let lookupCompany: (inn: string) => Promise<DaDataCompanyResult | null> = async () => null;
let lookupBank: (bik: string) => Promise<DaDataBankResult | null> = async () => null;

try {
  // @ts-ignore — module may not exist yet
  const dadata = await import("../services/dadata.js");
  if (dadata.lookupCompany) lookupCompany = dadata.lookupCompany;
  if (dadata.lookupBank) lookupBank = dadata.lookupBank;
} catch {
  // DaData service not available, using stubs
}

// --- Public types ---

export interface RequisiteCheckResult {
  parties: PartyCheckResult[];
  summary: { total: number; valid: number; invalid: number; warnings: number };
}

export interface PartyCheckResult {
  name: string | null;
  requisites: RequisiteStatus[];
}

export interface RequisiteStatus {
  type: string;
  value: string;
  status: "valid" | "invalid" | "warning" | "unchecked";
  message: string;
  expected?: string;
}

// --- Checksum helpers ---

const BANK_WEIGHTS = [7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1];

function validateBankAccount(account: string, bik: string): boolean {
  if (account.length !== 20 || bik.length !== 9) return false;
  const combined = bik.slice(6, 9) + account;
  return checksumMod10(combined, BANK_WEIGHTS);
}

function validateCorrAccount(account: string, bik: string): boolean {
  if (account.length !== 20 || bik.length !== 9) return false;
  const combined = `0${bik.slice(4, 6)}${account}`;
  return checksumMod10(combined, BANK_WEIGHTS);
}

function checksumMod10(digits: string, weights: number[]): boolean {
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += (Number(digits[i]) * weights[i]) % 10;
  }
  return sum % 10 === 0;
}

function validateKpp(kpp: string): { valid: boolean; message: string } {
  if (!/^\d{9}$/.test(kpp)) return { valid: false, message: "КПП должен содержать 9 цифр" };
  const pp = Number(kpp.slice(4, 6));
  if (pp < 1 || pp > 99) return { valid: false, message: `Недопустимый код причины постановки: ${pp}` };
  return { valid: true, message: "Формат КПП корректен" };
}

// --- Extraction ---

interface RawRequisite {
  type: string;
  value: string;
  position: number;
}

function extractAllRequisites(text: string): RawRequisite[] {
  const results: RawRequisite[] = [];

  // INN and OGRN via existing extractor
  for (const r of extractRequisites(text)) {
    const pos = text.indexOf(r.value);
    results.push({ type: r.type === "inn" ? "ИНН" : "ОГРН", value: r.value, position: pos >= 0 ? pos : 0 });
  }

  // KPP: 9 digits near "КПП"
  for (const m of text.matchAll(/КПП\s*[:;]?\s*(\d{9})\b/gi)) {
    results.push({ type: "КПП", value: m[1], position: m.index ?? 0 });
  }

  // BIK: 9 digits near "БИК" or "банк"
  for (const m of text.matchAll(/(?:БИК|бик)\s*[:;]?\s*(\d{9})\b/gi)) {
    results.push({ type: "БИК", value: m[1], position: m.index ?? 0 });
  }

  // Расчётный счёт: 20 digits near р/с, расч, счёт, счет
  for (const m of text.matchAll(/(?:р\/с|расч[её]тн\w*\s+сч[её]т\w*|р\.с\.)\s*[:;]?\s*(\d{20})\b/gi)) {
    results.push({ type: "Расчётный счёт", value: m[1], position: m.index ?? 0 });
  }

  // Корр. счёт: 20 digits near к/с, корр
  for (const m of text.matchAll(/(?:к\/с|корр\w*\s*\.?\s*сч[её]т\w*|к\.с\.)\s*[:;]?\s*(\d{20})\b/gi)) {
    results.push({ type: "Корр. счёт", value: m[1], position: m.index ?? 0 });
  }

  return results;
}

// --- Party grouping ---

/** Extract company names from text — looks for ООО/ОАО/ЗАО/ПАО/АО/ИП patterns */
function extractPartyNames(text: string): { name: string; position: number }[] {
  const results: { name: string; position: number }[] = [];
  const pattern = /(?:ООО|ОАО|ЗАО|ПАО|АО|ИП)\s*[«""]([^»""]+)[»""]/g;
  for (const m of text.matchAll(pattern)) {
    const fullName = m[0];
    results.push({ name: fullName, position: m.index ?? 0 });
  }
  return results;
}

function groupByParty(
  requisites: RawRequisite[],
  partyNames: { name: string; position: number }[],
): Map<string | null, RawRequisite[]> {
  const groups = new Map<string | null, RawRequisite[]>();

  if (partyNames.length === 0) {
    groups.set(null, requisites);
    return groups;
  }

  // Sort parties by position
  const sorted = [...partyNames].sort((a, b) => a.position - b.position);

  for (const req of requisites) {
    // Find nearest preceding party name
    let closest: string | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const p of sorted) {
      const dist = req.position - p.position;
      if (dist >= 0 && dist < bestDist) {
        bestDist = dist;
        closest = p.name;
      }
    }
    // If no preceding party, assign to nearest overall
    if (closest === null && sorted.length > 0) {
      for (const p of sorted) {
        const dist = Math.abs(req.position - p.position);
        if (dist < bestDist) {
          bestDist = dist;
          closest = p.name;
        }
      }
    }
    const list = groups.get(closest) ?? [];
    list.push(req);
    groups.set(closest, list);
  }

  return groups;
}

// --- Main ---

export async function checkRequisites(documentText: string): Promise<RequisiteCheckResult> {
  const rawRequisites = extractAllRequisites(documentText);
  const partyNames = extractPartyNames(documentText);
  const grouped = groupByParty(rawRequisites, partyNames);

  const parties: PartyCheckResult[] = [];
  let total = 0;
  let valid = 0;
  let invalid = 0;
  let warnings = 0;

  for (const [partyName, reqs] of grouped) {
    const statuses: RequisiteStatus[] = [];

    // Collect BIK for bank account validation
    const bik = reqs.find((r) => r.type === "БИК")?.value ?? null;

    // DaData lookups — collect INNs and BIKs for batch lookup
    const innReq = reqs.find((r) => r.type === "ИНН");
    const companyData = innReq ? await lookupCompany(innReq.value) : null;
    const bankData = bik ? await lookupBank(bik) : null;

    for (const req of reqs) {
      const s = await validateRequisite(req, bik, companyData, bankData);
      statuses.push(s);
      total++;
      if (s.status === "valid") valid++;
      else if (s.status === "invalid") invalid++;
      else if (s.status === "warning") warnings++;
    }

    // Cross-check with DaData if we have company data
    if (companyData && innReq) {
      // Check company status
      if (companyData.state.status !== "ACTIVE") {
        statuses.push({
          type: "Статус компании",
          value: companyData.state.status,
          status: "invalid",
          message: `Компания не является действующей (статус: ${companyData.state.status})`,
        });
        total++;
        invalid++;
      }

      // Check OGRN match
      const ogrnReq = reqs.find((r) => r.type === "ОГРН");
      if (ogrnReq && companyData.ogrn && ogrnReq.value !== companyData.ogrn) {
        statuses.push({
          type: "ОГРН (ЕГРЮЛ)",
          value: ogrnReq.value,
          status: "invalid",
          message: `ОГРН в документе не совпадает с ЕГРЮЛ`,
          expected: companyData.ogrn,
        });
        total++;
        invalid++;
      }

      // Check KPP match
      const kppReq = reqs.find((r) => r.type === "КПП");
      if (kppReq && companyData.kpp && kppReq.value !== companyData.kpp) {
        statuses.push({
          type: "КПП (ЕГРЮЛ)",
          value: kppReq.value,
          status: "warning",
          message: `КПП в документе отличается от основного КПП в ЕГРЮЛ (возможно филиал)`,
          expected: companyData.kpp,
        });
        total++;
        warnings++;
      }
    }

    // Cross-check bank corr account
    if (bankData && bik) {
      const corrReq = reqs.find((r) => r.type === "Корр. счёт");
      if (corrReq && bankData.correspondent_account && corrReq.value !== bankData.correspondent_account) {
        statuses.push({
          type: "Корр. счёт (DaData)",
          value: corrReq.value,
          status: "invalid",
          message: `Корр. счёт не совпадает с данными банка по БИК`,
          expected: bankData.correspondent_account,
        });
        total++;
        invalid++;
      }

      if (bankData.state.status !== "ACTIVE") {
        statuses.push({
          type: "Статус банка",
          value: bankData.state.status,
          status: "invalid",
          message: `Банк не является действующим (статус: ${bankData.state.status})`,
        });
        total++;
        invalid++;
      }
    }

    parties.push({ name: partyName, requisites: statuses });
  }

  return { parties, summary: { total, valid, invalid, warnings } };
}

async function validateRequisite(
  req: RawRequisite,
  bik: string | null,
  _companyData: DaDataCompanyResult | null,
  _bankData: DaDataBankResult | null,
): Promise<RequisiteStatus> {
  switch (req.type) {
    case "ИНН": {
      const ok = validateInn(req.value);
      return {
        type: "ИНН",
        value: req.value,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольная сумма ИНН корректна" : "Неверная контрольная сумма ИНН",
      };
    }
    case "ОГРН": {
      const ok = validateOgrn(req.value);
      return {
        type: "ОГРН",
        value: req.value,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольная сумма ОГРН корректна" : "Неверная контрольная сумма ОГРН",
      };
    }
    case "КПП": {
      const result = validateKpp(req.value);
      return {
        type: "КПП",
        value: req.value,
        status: result.valid ? "valid" : "invalid",
        message: result.message,
      };
    }
    case "БИК": {
      // BIK itself doesn't have a checksum, just format check
      const ok = /^\d{9}$/.test(req.value);
      return {
        type: "БИК",
        value: req.value,
        status: ok ? "valid" : "invalid",
        message: ok ? "Формат БИК корректен" : "БИК должен содержать 9 цифр",
      };
    }
    case "Расчётный счёт": {
      if (!bik) {
        return {
          type: "Расчётный счёт",
          value: req.value,
          status: "unchecked",
          message: "Невозможно проверить без БИК",
        };
      }
      const ok = validateBankAccount(req.value, bik);
      return {
        type: "Расчётный счёт",
        value: req.value,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольный ключ расчётного счёта корректен" : "Неверный контрольный ключ расчётного счёта",
      };
    }
    case "Корр. счёт": {
      if (!bik) {
        return {
          type: "Корр. счёт",
          value: req.value,
          status: "unchecked",
          message: "Невозможно проверить без БИК",
        };
      }
      const ok = validateCorrAccount(req.value, bik);
      return {
        type: "Корр. счёт",
        value: req.value,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольный ключ корр. счёта корректен" : "Неверный контрольный ключ корр. счёта",
      };
    }
    default:
      return { type: req.type, value: req.value, status: "unchecked", message: "Неизвестный тип реквизита" };
  }
}
