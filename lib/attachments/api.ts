import { createClient } from "@/lib/supabase/client";

import {
  ATTACHMENT_BUCKET,
  validateAttachment,
  type TransactionAttachment,
} from "./config";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PREVIEW_EXPIRY_SECONDS = 60;

function validateId(id: string): void {
  if (!UUID_PATTERN.test(id)) {
    throw new Error("INVALID_ID");
  }
}

async function readResponse(response: Response) {
  const result = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof result?.error === "string"
        ? result.error
        : "ATTACHMENT_REQUEST_FAILED"
    );
  }

  return result;
}

export async function getAttachments(
  transactionId: string
): Promise<TransactionAttachment[]> {
  validateId(transactionId);

  const supabase = createClient();

  const records: TransactionAttachment[] = [];

  const pageSize = 100;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("transaction_attachments")
      .select(
        "id, transaction_id, uploaded_by, file_name, storage_path, mime_type, file_size, is_deleted, deleted_at, deleted_by, created_at"
      )
      .eq("transaction_id", transactionId)
      .eq("is_deleted", false)
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error(
        "ATTACHMENTS_LOAD_FAILED"
      );
    }

    const page =
      (data || []) as TransactionAttachment[];

    records.push(...page);

    if (page.length < pageSize) {
      break;
    }
  }

  return records;
}

export async function uploadAttachment(
  transactionId: string,
  file: File
): Promise<TransactionAttachment> {
  validateId(transactionId);

  const validationError =
    validateAttachment(file);

  if (validationError) {
    throw new Error(validationError);
  }

  const formData = new FormData();

  formData.append(
    "transactionId",
    transactionId
  );

  formData.append("file", file);

  const response = await fetch(
    "/api/attachments/upload",
    {
      method: "POST",
      body: formData,
      credentials: "same-origin",
      cache: "no-store",
    }
  );

  const result = await readResponse(response);

  const attachment = Array.isArray(
    result?.attachment
  )
    ? result.attachment[0]
    : result?.attachment;

  if (
    !attachment ||
    typeof attachment.id !== "string" ||
    !UUID_PATTERN.test(attachment.id) ||
    attachment.transaction_id !== transactionId ||
    attachment.is_deleted !== false
  ) {
    throw new Error(
      "INVALID_ATTACHMENT_RESPONSE"
    );
  }

  return attachment as TransactionAttachment;
}

export async function getAttachmentPreviewUrl(
  attachmentId: string
): Promise<string> {
  validateId(attachmentId);

  const supabase = createClient();

  const {
    data: attachment,
    error: attachmentError,
  } = await supabase
    .from("transaction_attachments")
    .select("storage_path")
    .eq("id", attachmentId)
    .eq("is_deleted", false)
    .maybeSingle();

  if (
    attachmentError ||
    !attachment?.storage_path
  ) {
    throw new Error(
      "ATTACHMENT_NOT_FOUND"
    );
  }

  const { data, error } =
    await supabase.storage
      .from(ATTACHMENT_BUCKET)
      .createSignedUrl(
        attachment.storage_path,
        PREVIEW_EXPIRY_SECONDS
      );

  if (error || !data?.signedUrl) {
    throw new Error(
      "ATTACHMENT_PREVIEW_FAILED"
    );
  }

  return data.signedUrl;
}

export async function removeAttachment(
  attachmentId: string
): Promise<void> {
  validateId(attachmentId);

  const response = await fetch(
    "/api/attachments/remove",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        attachmentId,
      }),
      credentials: "same-origin",
      cache: "no-store",
    }
  );

  const result = await readResponse(response);

  if (
    result?.success !== true ||
    result?.attachmentId !== attachmentId
  ) {
    throw new Error(
      "ATTACHMENT_REMOVE_FAILED"
    );
  }
}