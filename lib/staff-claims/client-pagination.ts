export const CLAIM_PAGE_SIZE = 20;

export function createClaimListQuery(input: {
  page: number;
  companyId?: string;
}): string {
  if (
    !Number.isSafeInteger(input.page) ||
    input.page < 0 ||
    input.page > 100
  ) {
    throw new Error("INVALID_CLAIM_PAGE");
  }

  const params = new URLSearchParams({
    limit: String(CLAIM_PAGE_SIZE),
    offset: String(input.page * CLAIM_PAGE_SIZE),
  });

  if (input.companyId !== undefined) {
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        input.companyId
      )
    ) {
      throw new Error("INVALID_COMPANY_ID");
    }

    params.set(
      "companyId",
      input.companyId.toLowerCase()
    );
  }

  return params.toString();
}
