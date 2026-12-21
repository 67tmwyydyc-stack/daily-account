import { isFinancialTimestamp } from "../finance/timestamp";
import { createClient } from "@/lib/supabase/client";

import {
  ATTACHMENT_BUCKET,
  validateAttachment,
  isValidAttachmentName, isValidAttachmentMimeType, isValidAttachmentSize,
  type TransactionAttachment,
} from "./config";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PREVIEW_EXPIRY_SECONDS = 60;

function validateId(id: string): void {
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    throw new Error("INVALID_ID");
  }
}

const columns =
  "id,transaction_id,uploaded_by,file_name,storage_path,mime_type,file_size,is_deleted,deleted_at,deleted_by,created_at";

function checkedAttachment(value: unknown, bookId: string, transactionId: string) {
  const row = value as TransactionAttachment;
  if (!row || row.transaction_id !== transactionId || row.is_deleted !== false ||
      row.deleted_at !== null || row.deleted_by !== null ||
      typeof row.file_name !== "string" || !isValidAttachmentName(row.file_name) ||
      !isValidAttachmentMimeType(row.mime_type) || !isValidAttachmentSize(row.file_size) ||
      !isFinancialTimestamp(row.created_at)) throw new Error("INVALID_ATTACHMENT_RESPONSE");
  validateId(row.id);
  validateId(row.uploaded_by);
  if (row.storage_path !== [row.uploaded_by, bookId, transactionId, row.id].join("/")) {
    throw new Error("INVALID_ATTACHMENT_RESPONSE");
  }
  return row;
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
  bookId: string,
  transactionId: string
): Promise<TransactionAttachment[]> {
  validateId(transactionId);

  const supabase = createClient();

  validateId(bookId);
  const seen = new Set<string>();
  const records: TransactionAttachment[] = [];

  const pageSize = 100;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("transaction_attachments")
      .select(columns)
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

    if (!Array.isArray(data) || data.length > pageSize) throw new Error("INVALID_ATTACHMENT_RESPONSE");
    const page = data;
    for (const item of page) {
      const row = checkedAttachment(item, bookId, transactionId);
      if (seen.has(row.id)) throw new Error("DUPLICATE_ATTACHMENT");
      seen.add(row.id);
      records.push(row);
    }

    if (page.length < pageSize) {
      break;
    }
  }

  return records;
}

export async function uploadAttachment(
  bookId: string,
  transactionId: string,
  file: File
): Promise<TransactionAttachment> {
  validateId(transactionId);

  validateId(bookId);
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

  const rows = result?.attachment;
  const attachment = checkedAttachment(
    Array.isArray(rows) && rows.length === 1 ? rows[0] : rows, bookId, transactionId
  );
  if (attachment.file_size !== file.size || attachment.mime_type !== file.type) {
    throw new Error("INVALID_ATTACHMENT_RESPONSE");
  }
  return attachment;
}

export async function getAttachmentPreviewUrl(
  bookId: string, transactionId: string, attachmentId: string
): Promise<string> {
  validateId(bookId);
  validateId(transactionId);
  validateId(attachmentId);
  const supabase = createClient();

  async function readActive() {
    const { data, error } = await supabase.from("transaction_attachments")
      .select(columns).eq("id", attachmentId).eq("transaction_id", transactionId)
      .eq("is_deleted", false).maybeSingle();
    if (error || data?.id !== attachmentId) throw new Error("ATTACHMENT_NOT_FOUND");
    return checkedAttachment(data, bookId, transactionId);
  }

  const attachment = await readActive();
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

  const current = await readActive();
  if (current.storage_path !== attachment.storage_path ||
      new URL(data.signedUrl).protocol !== "https:") throw new Error("ATTACHMENT_PREVIEW_FAILED");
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