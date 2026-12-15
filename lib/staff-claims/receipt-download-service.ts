import "server-only";

import { requireClaimFeature } from "./api-feature";
import { requireClaimApiUser } from "./api-auth";
import { requireClaimUuid } from "./api-validation";
import { normalizeClaimReceiptDownload } from "./receipt-download-normalize";
import { readClaimReceiptObject } from "./receipt-object-service";
import { createClaimReceiptDownload } from "./receipt-download-response";

export async function downloadStaffClaimReceipt(
  params: URLSearchParams
): Promise<Response> {
  requireClaimFeature("attachments");

  const allowed = [
    "companyId",
    "claimId",
    "attachmentId",
  ];

  for (const key of params.keys()) {
    if (!allowed.includes(key)) {
      throw new Error("INVALID_REQUEST");
    }
  }

  for (const key of allowed) {
    if (params.getAll(key).length !== 1) {
      throw new Error("INVALID_REQUEST");
    }
  }

  const companyId = requireClaimUuid(
    params.get("companyId")
  );

  const claimId = requireClaimUuid(
    params.get("claimId")
  );

  const attachmentId = requireClaimUuid(
    params.get("attachmentId")
  );

  const { supabase } = await requireClaimApiUser();

  const scope = {
    p_company_id: companyId,
    p_claim_id: claimId,
    p_attachment_id: attachmentId,
  };

  async function authorize() {
    const { data, error } = await supabase.rpc(
      "get_claim_attachment_download",
      scope
    );

    if (error) {
      throw new Error("ATTACHMENT_UNAVAILABLE");
    }

    return normalizeClaimReceiptDownload(
      data,
      companyId,
      claimId,
      attachmentId
    );
  }

  const receipt = await authorize();

  const bytes = await readClaimReceiptObject(
    receipt
  );

  const latest = await authorize();

  if (
    latest.objectPath !== receipt.objectPath ||
    latest.sizeBytes !== receipt.sizeBytes ||
    latest.mimeType !== receipt.mimeType
  ) {
    throw new Error("ATTACHMENT_UNAVAILABLE");
  }

  return createClaimReceiptDownload(
    bytes,
    latest.originalName
  );
}
