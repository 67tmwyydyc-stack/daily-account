import { normalizeReceiptItems, type ClaimReceiptItem } from "./receipt-list-normalize";
import { validateClaimReceiptSelection } from "./receipt-selection";

type Scope = {
  companyId: string;
  claimId: string;
};

type MutationScope = Scope & {
  expectedUpdatedAt: string;
};

function query(scope: Scope) {
  return new URLSearchParams({
    companyId: scope.companyId,
    claimId: scope.claimId,
  });
}

export async function loadClaimReceipts(
  scope: Scope,
  signal?: AbortSignal
): Promise<ClaimReceiptItem[]> {
  const response = await fetch(
    `/api/claims/receipts/list?${query(scope)}`,
    {
      credentials: "same-origin",
      cache: "no-store",
      signal,
    }
  );

  if (!response.ok) {
    throw new Error("RECEIPT_LIST_UNAVAILABLE");
  }

  const result = await response.json();

  if (
    result.success !== true ||
    result.companyId !== scope.companyId ||
    result.claimId !== scope.claimId ||
    !Array.isArray(result.items) ||
    result.items.length > 100
  ) {
    throw new Error("INVALID_RECEIPT_LIST");
  }

  return normalizeReceiptItems(result.items, "client");
}

export async function uploadClaimReceipt(
  scope: MutationScope,
  attachmentId: string,
  file: File,
  existingCount: number
) {
  validateClaimReceiptSelection([file], existingCount);

  const form = new FormData();

  form.set("companyId", scope.companyId);
  form.set("claimId", scope.claimId);
  form.set("attachmentId", attachmentId);
  form.set("expectedUpdatedAt", scope.expectedUpdatedAt);
  form.set("file", file);

  const response = await fetch(
    "/api/claims/receipts/upload",
    {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      body: form,
    }
  );

  if (!response.ok) {
    throw new Error("RECEIPT_UPLOAD_UNCONFIRMED");
  }

  const result = await response.json();

  if (
    result.attachmentId !== attachmentId ||
    result.status !== "active"
  ) {
    throw new Error("RECEIPT_UPLOAD_UNCONFIRMED");
  }
}

export function claimReceiptDownloadUrl(
  scope: Scope,
  attachmentId: string
) {
  const params = query(scope);
  params.set("attachmentId", attachmentId);

  return `/api/claims/receipts/download?${params}`;
}

export async function removeClaimReceipt(
  scope: MutationScope,
  attachmentId: string
) {
  const response = await fetch(
    "/api/claims/receipts/remove",
    {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...scope,
        attachmentId,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("RECEIPT_REMOVAL_UNCONFIRMED");
  }

  const result = await response.json();

  if (
    result.attachmentId !== attachmentId ||
    result.status !== "removed"
  ) {
    throw new Error("RECEIPT_REMOVAL_UNCONFIRMED");
  }
}
