import "server-only";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function assertClaimReceiptObjectPath(
  companyId: string,
  claimId: string,
  attachmentId: string,
  objectPath: unknown
): string {
  const ids = [
    companyId,
    claimId,
    attachmentId,
  ];

  if (!ids.every(id => UUID.test(id))) {
    throw new Error("INVALID_ATTACHMENT_PATH");
  }

  const expected =
    ids.map(id => id.toLowerCase()).join("/");

  if (objectPath !== expected) {
    throw new Error("INVALID_ATTACHMENT_PATH");
  }

  return expected;
}
