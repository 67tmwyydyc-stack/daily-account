import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { getSecureBookActor } from "@/lib/account-books/secure-actor";
import { createAdminClient } from "@/lib/supabase/admin";

import {
  ATTACHMENT_BUCKET,
  MAX_ATTACHMENT_SIZE,
  validateAttachment,
} from "@/lib/attachments/config";

import {
  validateAttachmentContent,
} from "@/lib/attachments/server-validation";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_REQUEST_SIZE =
  MAX_ATTACHMENT_SIZE + 65536;

function fail(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");

    const allowedOrigin =
      process.env.APP_ORIGIN ||
      request.nextUrl.origin;

    if (!origin || origin !== allowedOrigin) {
      return fail("INVALID_ORIGIN", 403);
    }

    const actor = await getSecureBookActor().catch(() => null);

    if (!actor) {
      return fail("UNAUTHORIZED", 401);
    }

    const supabase = actor.supabase;
    const user = { id: actor.userId };

    const contentType =
      request.headers.get("content-type") || "";

    if (
      !contentType.toLowerCase().startsWith(
        "multipart/form-data;"
      )
    ) {
      return fail("INVALID_CONTENT_TYPE", 415);
    }

    const contentLength =
      request.headers.get("content-length");

    if (contentLength !== null) {
      const length = Number(contentLength);

      if (
        !Number.isSafeInteger(length) ||
        length <= 0 ||
        length > MAX_REQUEST_SIZE
      ) {
        return fail("REQUEST_TOO_LARGE", 413);
      }
    }

    if (!request.body) {
      return fail("INVALID_REQUEST", 400);
    }

    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        received += value.byteLength;

        if (received > MAX_REQUEST_SIZE) {
          await reader.cancel();

          return fail("REQUEST_TOO_LARGE", 413);
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const body = new Uint8Array(received);
    let offset = 0;

    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }

    let formData: FormData;

    try {
      formData = await new Response(body, {
        headers: {
          "Content-Type": contentType,
        },
      }).formData();
    } catch {
      return fail("INVALID_FORM_DATA", 400);
    }

    const transactionId =
      formData.get("transactionId");

    const file = formData.get("file");

    if (
      typeof transactionId !== "string" ||
      !UUID_PATTERN.test(transactionId) ||
      !(file instanceof File) ||
      formData.getAll("file").length !== 1 ||
      formData.getAll("transactionId").length !== 1
    ) {
      return fail("INVALID_REQUEST", 400);
    }

    const validationError =
      validateAttachment(file);

    if (validationError) {
      return fail(validationError, 400);
    }

    const bytes = new Uint8Array(
      await file.arrayBuffer()
    );

    const contentError =
      validateAttachmentContent(
        bytes,
        file.type
      );

    if (contentError) {
      return fail(contentError, 400);
    }

    const {
      data: transaction,
      error: transactionError,
    } = await supabase
      .from("account_transactions")
      .select("id, book_id, transaction_date")
      .eq("id", transactionId)
      .eq("is_deleted", false)
      .maybeSingle();

    if (transactionError || !transaction) {
      return fail("TRANSACTION_NOT_FOUND", 404);
    }

    const {
      data: book,
      error: bookError,
    } = await supabase
      .from("account_books")
      .select("id")
      .eq("id", transaction.book_id)
      
      .eq("is_archived", false)
      .maybeSingle();

    if (bookError || !book) {
      return fail("ATTACHMENT_ACCESS_DENIED", 403);
    }

    const {
      data: canModify,
      error: permissionError,
    } = await supabase.rpc(
      "can_modify_transaction_attachment",
      {
        p_transaction_id: transaction.id,
      }
    );

    if (permissionError) {
      return fail("ATTACHMENT_PERMISSION_CHECK_FAILED", 500);
    }

    if (canModify !== true) {
      return fail("ATTACHMENT_ACCESS_DENIED", 403);
    }

    const admin = createAdminClient();

    const securePermission = await admin.rpc(
      "can_actor_modify_attachment_secure",
      {
        p_user_id: user.id,
        p_transaction_id: transactionId,
        p_session_id: actor.sessionId,
      }
    );

    if (securePermission.error) {
      return fail("ATTACHMENT_PERMISSION_CHECK_FAILED", 500);
    }

    if (securePermission.data !== true) {
      return fail("ATTACHMENT_ACCESS_DENIED", 403);
    }

    const attachmentId = randomUUID();

    const storagePath = [
      user.id,
      book.id,
      transactionId,
      attachmentId,
    ].join("/");

    const { error: uploadError } =
      await admin.storage
        .from(ATTACHMENT_BUCKET)
        .upload(storagePath, bytes, {
          contentType: file.type,
          cacheControl: "0",
          upsert: false,
        });

    if (uploadError) {
      return fail("ATTACHMENT_UPLOAD_FAILED", 500);
    }

    const {
      data: attachment,
      error: registerError,
    } = await admin.rpc(
      "register_transaction_attachment",
      {
        p_user_id: user.id,
        p_session_id: actor.sessionId,
        p_attachment_id: attachmentId,
        p_transaction_id: transactionId,
        p_file_name: file.name.trim(),
        p_mime_type: file.type,
        p_file_size: bytes.byteLength,
      }
    );

    if (registerError || !attachment) {
      // Verify before cleanup in case the RPC
      // committed but its response was lost.
      const {
        data: existing,
        error: lookupError,
      } = await admin
        .from("transaction_attachments")
        .select("id")
        .eq("id", attachmentId)
        .maybeSingle();

      const confirmedRejection =
        registerError?.code === "P0001" &&
        [
          "INVALID_ATTACHMENT",
          "ATTACHMENT_ACCESS_DENIED",
          "ATTACHMENT_STORAGE_LIMIT",
          "ATTACHMENT_COUNT_LIMIT",
          "ATTACHMENT_FILE_NOT_FOUND",
          "ACCOUNTING_DATE_SETTLED",
          "ACCOUNT_BOOK_ARCHIVED",
          "TRANSACTION_DELETED",
          "TRANSACTION_NOT_FOUND",
        ].includes(registerError.message);

      if (!lookupError && !existing && confirmedRejection) {
        const { error: cleanupError } =
          await admin.storage
            .from(ATTACHMENT_BUCKET)
            .remove([storagePath]);

        if (cleanupError) {
          console.error(
            "ATTACHMENT_CLEANUP_FAILED",
            attachmentId
          );
        }
      } else if (lookupError || !existing) {
        console.error(
          "ATTACHMENT_RECONCILIATION_REQUIRED",
          attachmentId
        );
      }

      return fail(
        "ATTACHMENT_REGISTER_FAILED",
        500
      );
    }

    return NextResponse.json(
      { attachment },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return fail("ATTACHMENT_REQUEST_FAILED", 500);
  }
}