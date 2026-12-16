import { readCompanies, readClaims } from "./client-records";
import { readClaimItems } from "./client-response";

const CLAIM_READ_PATHS = {
  companies: "/api/claims/companies",
  mine: "/api/claims/mine",
  company: "/api/claims/company",
} as const;

export async function fetchClaimData(
  scope: keyof typeof CLAIM_READ_PATHS,
  params?: URLSearchParams,
  signal?: AbortSignal
): Promise<unknown> {
  const query = params?.toString();

  const response = await fetch(
    CLAIM_READ_PATHS[scope] + (query ? `?${query}` : ""),
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      signal,
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (response.status === 401) {
    throw new Error("AUTH_REQUIRED");
  }

  if (response.status === 404) {
    throw new Error("CLAIM_FEATURE_DISABLED");
  }

  if (!response.ok) {
    throw new Error("CLAIM_READ_FAILED");
  }

  const items = readClaimItems(await response.json());

  if (scope === "companies") {
    return readCompanies(items);
  }

  return readClaims(
    items,
    scope === "company"
      ? params?.get("companyId") ?? undefined
      : undefined
  );
}
