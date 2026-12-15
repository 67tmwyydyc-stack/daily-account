import "server-only";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  validateAttachmentContent,
} from "@/lib/attachments/server-validation";

import {
  assertClaimReceiptObjectPath,
} from "./receipt-object-guard";

const BUCKET = "staff-claim-attachments";

type ReceiptObject = {
  companyId: string;
  claimId: string;
  attachmentId: string;
  objectPath: string;
  mimeType: string;
  sizeBytes: number;
};

function validateBytes(
  receipt: ReceiptObject,
  bytes: Uint8Array
) {
  if (
    bytes.byteLength !== receipt.sizeBytes ||
    bytes.byteLength <= 0 ||
    bytes.byteLength > 5242880
  ) {
    throw new Error("INVALID_ATTACHMENT_SIZE");
  }

  const error = validateAttachmentContent(
    bytes,
    receipt.mimeType
  );

  if (error) {
    throw new Error(error);
  }
}

function getPath(receipt: ReceiptObject) {
  return assertClaimReceiptObjectPath(
    receipt.companyId,
    receipt.claimId,
    receipt.attachmentId,
    receipt.objectPath
  );
}

export async function storeClaimReceiptObject(
  receipt: ReceiptObject,
  bytes: Uint8Array
): Promise<void> {
  const path = getPath(receipt);

  validateBytes(receipt, bytes);

  const admin = createAdminClient();

  const { error } = await admin.storage
    .from(BUCKET)
    .upload(path, bytes, {
      contentType: receipt.mimeType,
      cacheControl: "0",
      upsert: false,
    });

  if (error) {
    throw new Error("RECEIPT_UPLOAD_UNCONFIRMED");
  }
}

export async function readClaimReceiptObject(
  receipt: ReceiptObject
): Promise<Uint8Array> {
  const path = getPath(receipt);

  const admin = createAdminClient();

  const { data, error } = await admin.storage
    .from(BUCKET)
    .download(path);

  if (error || !data) {
    throw new Error("ATTACHMENT_UNAVAILABLE");
  }

  if (
    data.size !== receipt.sizeBytes ||
    data.size > 5242880
  ) {
    throw new Error("INVALID_ATTACHMENT_SIZE");
  }

  const bytes = new Uint8Array(
    await data.arrayBuffer()
  );

  validateBytes(receipt, bytes);

  return bytes;
}
