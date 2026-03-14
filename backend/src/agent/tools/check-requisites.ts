/**
 * Validates requisites extracted by the LLM.
 * No regex extraction — LLM handles that, this tool only validates + verifies via DaData.
 */

import { validateInn, validateOgrn, validateBankAccount, validateCorrAccount } from "./check-inn.js";
import { lookupCompany, lookupBank } from "../../services/dadata.js";

export interface PartyInput {
  name: string;
  inn?: string;
  ogrn?: string;
  kpp?: string;
  bik?: string;
  account?: string;
  corr_account?: string;
  address?: string;
  director?: string;
}

export interface RequisiteStatus {
  type: string;
  value: string;
  status: "valid" | "invalid" | "warning" | "unchecked";
  message: string;
  expected?: string;
}

export interface PartyCheckResult {
  name: string;
  requisites: RequisiteStatus[];
}

export interface RequisiteCheckResult {
  parties: PartyCheckResult[];
  summary: { total: number; valid: number; invalid: number; warnings: number };
}

export async function checkRequisites(parties: PartyInput[]): Promise<RequisiteCheckResult> {
  const results: PartyCheckResult[] = [];
  let total = 0;
  let valid = 0;
  let invalid = 0;
  let warnings = 0;

  for (const party of parties) {
    const statuses: RequisiteStatus[] = [];

    // 1. Validate INN checksum
    if (party.inn) {
      const ok = validateInn(party.inn);
      statuses.push({
        type: "ИНН", value: party.inn,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольная сумма корректна" : "Неверная контрольная сумма ИНН",
      });
    }

    // 2. Validate OGRN checksum
    if (party.ogrn) {
      const ok = validateOgrn(party.ogrn);
      statuses.push({
        type: "ОГРН", value: party.ogrn,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольная сумма корректна" : "Неверная контрольная сумма ОГРН",
      });
    }

    // 3. Validate KPP format
    if (party.kpp) {
      const ok = /^\d{9}$/.test(party.kpp);
      const pp = ok ? Number(party.kpp.slice(4, 6)) : 0;
      const formatOk = ok && pp >= 1 && pp <= 99;
      statuses.push({
        type: "КПП", value: party.kpp,
        status: formatOk ? "valid" : "invalid",
        message: formatOk ? "Формат корректен" : "Неверный формат КПП",
      });
    }

    // 4. Validate BIK format
    if (party.bik) {
      const ok = /^\d{9}$/.test(party.bik);
      statuses.push({
        type: "БИК", value: party.bik,
        status: ok ? "valid" : "invalid",
        message: ok ? "Формат корректен" : "БИК должен содержать 9 цифр",
      });
    }

    // 5. Validate bank account + BIK
    if (party.account && party.bik) {
      const ok = validateBankAccount(party.account, party.bik);
      statuses.push({
        type: "Расчётный счёт", value: party.account,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольный ключ корректен" : "Неверный контрольный ключ расчётного счёта",
      });
    } else if (party.account) {
      statuses.push({
        type: "Расчётный счёт", value: party.account,
        status: "unchecked", message: "Невозможно проверить без БИК",
      });
    }

    // 6. Validate corr account + BIK
    if (party.corr_account && party.bik) {
      const ok = validateCorrAccount(party.corr_account, party.bik);
      statuses.push({
        type: "Корр. счёт", value: party.corr_account,
        status: ok ? "valid" : "invalid",
        message: ok ? "Контрольный ключ корректен" : "Неверный контрольный ключ корр. счёта",
      });
    }

    // 7. DaData: verify company by INN
    if (party.inn && validateInn(party.inn)) {
      const company = await lookupCompany(party.inn);
      if (company) {
        // Check company status
        if (company.status && company.status !== "ACTIVE") {
          statuses.push({
            type: "Статус компании", value: company.status,
            status: "invalid",
            message: `Компания не является действующей (статус: ${company.status})`,
          });
        }

        // Check OGRN match
        if (party.ogrn && company.ogrn && party.ogrn !== company.ogrn) {
          statuses.push({
            type: "ОГРН (ЕГРЮЛ)", value: party.ogrn,
            status: "invalid",
            message: "ОГРН в документе не совпадает с ЕГРЮЛ",
            expected: company.ogrn,
          });
        }

        // Check KPP match
        if (party.kpp && company.kpp && party.kpp !== company.kpp) {
          statuses.push({
            type: "КПП (ЕГРЮЛ)", value: party.kpp,
            status: "warning",
            message: "КПП отличается от основного в ЕГРЮЛ (возможно филиал)",
            expected: company.kpp,
          });
        }

        // Check name match (informational)
        if (company.name) {
          statuses.push({
            type: "Наименование (ЕГРЮЛ)", value: company.name.shortWithOpf || company.name.fullWithOpf,
            status: "valid",
            message: `По ЕГРЮЛ: ${company.name.fullWithOpf}`,
          });
        }

        // Check director
        if (party.director && company.management) {
          const egrul = company.management.name.toLowerCase();
          const doc = party.director.toLowerCase();
          const match = egrul.includes(doc) || doc.includes(egrul);
          statuses.push({
            type: "Руководитель", value: party.director,
            status: match ? "valid" : "warning",
            message: match
              ? `Совпадает с ЕГРЮЛ: ${company.management.name}`
              : `В ЕГРЮЛ: ${company.management.name}, ${company.management.post}`,
            expected: match ? undefined : company.management.name,
          });
        }

        // Check address
        if (party.address && company.address) {
          statuses.push({
            type: "Адрес (ЕГРЮЛ)", value: party.address,
            status: "unchecked",
            message: `Адрес в ЕГРЮЛ: ${company.address}`,
          });
        }
      }
    }

    // 8. DaData: verify bank by BIK
    if (party.bik && /^\d{9}$/.test(party.bik)) {
      const bank = await lookupBank(party.bik);
      if (bank) {
        if (bank.status && bank.status !== "ACTIVE") {
          statuses.push({
            type: "Статус банка", value: bank.status,
            status: "invalid",
            message: `Банк не является действующим (статус: ${bank.status})`,
          });
        }

        // Check corr account from DaData
        if (party.corr_account && bank.correspondentAccount && party.corr_account !== bank.correspondentAccount) {
          statuses.push({
            type: "Корр. счёт (банк)", value: party.corr_account,
            status: "invalid",
            message: "Корр. счёт не совпадает с данными банка",
            expected: bank.correspondentAccount,
          });
        }

        statuses.push({
          type: "Банк", value: bank.name.payment,
          status: "valid",
          message: `Банк: ${bank.name.payment}`,
        });
      }
    }

    // Count
    for (const s of statuses) {
      total++;
      if (s.status === "valid") valid++;
      else if (s.status === "invalid") invalid++;
      else if (s.status === "warning") warnings++;
    }

    results.push({ name: party.name, requisites: statuses });
  }

  return { parties: results, summary: { total, valid, invalid, warnings } };
}
