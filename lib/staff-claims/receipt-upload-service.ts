import "server-only";

import { requireClaimFeature } from "./api-feature";
import { requireClaimRequestOrigin } from "./api-origin";
import { requireClaimApiUser } from "./api-auth";
import { readClaimReceiptForm } from "./receipt-request";
import { prepareClaimReceiptUpload } from "./receipt-upload-input";
import { normalizeClaimReceiptReservation } from "./receipt-reservation-normalize";
import { normalizeClaimReceiptFinalization } from "./receipt-finalization-normalize";
import {
  storeClaimReceiptObject,
  readClaimReceiptObject,
} from "./receipt-object-service";

import { timingSafeEqual } from "node:crypto";

export async function uploadStaffClaimReceipt(
  request: Request
) {
  requireClaimFeature("attachments");
  requireClaimRequestOrigin(request);

  const { supabase } = await requireClaimApiUser();

  const form = await readClaimReceiptForm(request);
  const input = await prepareClaimReceiptUpload(form);

  const scope = {
    p_company_id: input.companyId,
    p_claim_id: input.claimId,
    p_attachment_id: input.attachmentId,
  };

  const reservation = await supabase.rpc(
    "reserve_claim_attachment_checked",
    {
      ...scope,
      p_original_name: input.originalName,
      p_mime_type: input.mimeType,
      p_size_bytes: input.sizeBytes,
      p_expected_updated_at: input.expectedUpdatedAt,
    }
  );

  if (reservation.error) {
    throw new Error("RECEIPT_RESERVATION_FAILED");
  }

  const reserved = normalizeClaimReceiptReservation(
    reservation.data,
    input.companyId,
    input.claimId,
    input.attachmentId
  );

  const receipt = {
    companyId: input.companyId,
    claimId: input.claimId,
    attachmentId: input.attachmentId,
    objectPath: reserved.objectPath,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
  };

  if (reserved.status === "pending") {
    try {
      await storeClaimReceiptObject(
        receipt,
        input.bytes
      );
    } catch {
      // Upload outcome may be uncertain.
      // Verify existing bytes before finalizing.
    }
  }

  const stored = await readClaimReceiptObject(receipt);

  if (
    stored.byteLength !== input.bytes.byteLength ||
    !timingSafeEqual(stored, input.bytes)
  ) {
    throw new Error("RECEIPT_CONTENT_CONFLICT");
  }

  const finalized = await supabase.rpc(
    "finalize_claim_attachment",
    scope
  );

  if (finalized.error) {
    throw new Error("RECEIPT_FINALIZATION_FAILED");
  }

  return normalizeClaimReceiptFinalization(
    finalized.data,
    input.attachmentId
  );
}
