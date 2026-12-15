export function parseClaimPagination(
  params: URLSearchParams
) {
  const rawLimit = params.get("limit") ?? "50";
  const rawOffset = params.get("offset") ?? "0";

  if (
    !/^\d{1,3}$/.test(rawLimit) ||
    !/^\d{1,6}$/.test(rawOffset)
  ) {
    throw new Error("INVALID_PAGINATION");
  }

  const limit = Number(rawLimit);
  const offset = Number(rawOffset);

  if (
    limit < 1 ||
    limit > 100 ||
    offset < 0 ||
    offset > 100000
  ) {
    throw new Error("INVALID_PAGINATION");
  }

  return { limit, offset };
}
