/**
 * DaData API client for company and bank lookups.
 * Uses suggestions API (findById) to query EGRUL/EGIP data.
 * Docs: https://dadata.ru/api/find-company/
 */

const DADATA_BASE = "https://suggestions.dadata.ru/suggestions/api/4_1/rs";

export interface CompanyData {
	inn: string;
	kpp: string | null;
	ogrn: string | null;
	name: {
		fullWithOpf: string;
		shortWithOpf: string;
	};
	management: {
		name: string;
		post: string;
	} | null;
	address: string | null;
	status: string | null;
}

export interface BankData {
	bic: string;
	correspondentAccount: string | null;
	name: {
		payment: string;
		short: string | null;
	};
	address: string | null;
	status: string | null;
}

function getApiKey(): string {
	const key = process.env.DADATA_API_KEY;
	if (!key) {
		throw new Error("DADATA_API_KEY is not set");
	}
	return key;
}

function headers(): Record<string, string> {
	return {
		Authorization: `Token ${getApiKey()}`,
		"Content-Type": "application/json",
	};
}

/**
 * Lookup company by INN in EGRUL via DaData.
 * Returns null if not found or on error.
 */
export async function lookupCompany(
	inn: string,
): Promise<CompanyData | null> {
	try {
		const response = await fetch(`${DADATA_BASE}/findById/party`, {
			method: "POST",
			headers: headers(),
			body: JSON.stringify({ query: inn }),
		});

		if (!response.ok) {
			console.error(
				`DaData party lookup failed: ${response.status} ${response.statusText}`,
			);
			return null;
		}

		const json = (await response.json()) as {
			suggestions: Array<{
				value: string;
				data: {
					inn: string;
					kpp: string | null;
					ogrn: string | null;
					management: { name: string; post: string } | null;
					address: { value: string } | null;
					state: { status: string } | null;
					name: {
						full_with_opf: string;
						short_with_opf: string;
					};
				};
			}>;
		};

		const first = json.suggestions?.[0];
		if (!first) return null;

		const d = first.data;
		return {
			inn: d.inn,
			kpp: d.kpp,
			ogrn: d.ogrn,
			name: {
				fullWithOpf: d.name.full_with_opf,
				shortWithOpf: d.name.short_with_opf,
			},
			management: d.management
				? { name: d.management.name, post: d.management.post }
				: null,
			address: d.address?.value ?? null,
			status: d.state?.status ?? null,
		};
	} catch (error) {
		console.error("DaData company lookup error:", error);
		return null;
	}
}

/**
 * Lookup bank by BIK via DaData.
 * Returns null if not found or on error.
 */
export async function lookupBank(bik: string): Promise<BankData | null> {
	try {
		const response = await fetch(`${DADATA_BASE}/findById/bank`, {
			method: "POST",
			headers: headers(),
			body: JSON.stringify({ query: bik }),
		});

		if (!response.ok) {
			console.error(
				`DaData bank lookup failed: ${response.status} ${response.statusText}`,
			);
			return null;
		}

		const json = (await response.json()) as {
			suggestions: Array<{
				data: {
					bic: string;
					correspondent_account: string | null;
					name: { payment: string; short: string | null };
					address: { value: string } | null;
					state: { status: string } | null;
				};
			}>;
		};

		const first = json.suggestions?.[0];
		if (!first) return null;

		const d = first.data;
		return {
			bic: d.bic,
			correspondentAccount: d.correspondent_account,
			name: {
				payment: d.name.payment,
				short: d.name.short,
			},
			address: d.address?.value ?? null,
			status: d.state?.status ?? null,
		};
	} catch (error) {
		console.error("DaData bank lookup error:", error);
		return null;
	}
}
