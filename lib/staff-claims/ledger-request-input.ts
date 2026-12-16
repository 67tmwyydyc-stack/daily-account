import {
  requireClaimObject,
  requireClaimUuid,
} from "./api-validation";

import {
  prepareClaimPosting,
  prepareClaimBookLink,
} from "./ledger-validation";

export function prepareClaimPostingRequest(value: unknown) {
  const row = requireClaimObject(value, [
    "companyId",
    "claimId",
    "paymentId",
    "bookId",
    "fundAccountId",
  ]);

  return prepareClaimPosting({
    companyId: requireClaimUuid(row.companyId),
    claimId: requireClaimUuid(row.claimId),
    paymentId: requireClaimUuid(row.paymentId),
    bookId: requireClaimUuid(row.bookId),
    fundAccountId: requireClaimUuid(row.fundAccountId),
  });
}

export function prepareClaimBookLinkRequest(value: unknown) {
  const row = requireClaimObject(value, [
    "companyId",
    "bookId",
  ]);

  return prepareClaimBookLink(
    requireClaimUuid(row.companyId),
    requireClaimUuid(row.bookId)
  );
}
