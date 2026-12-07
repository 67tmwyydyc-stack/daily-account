import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_REQUEST_SIZE = 2048;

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

    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return fail("UNAUTHORIZED", 401);
    }

    const contentType =
      request.headers.get("content-type") || "";

    if (
      contentType.split(";")[0].trim().toLowerCase()
      !== "application/json"
    ) {
      return fail("INVALID_CONTENT_TYPE", 415);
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

    const bytes = new Uint8Array(received);

    let offset = 0;

    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    let body: unknown;

    try {
      body = JSON.parse(
        new TextDecoder("utf-8", {
          fatal: true,
        }).decode(bytes)
      );
    } catch {
      return fail("INVALID_REQUEST", 400);
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !("attachmentId" in body) ||
      typeof body.attachmentId !== "string" ||
      !UUID_PATTERN.test(body.attachmentId)
    ) {
      return fail("INVALID_ATTACHMENT_ID", 400);
    }

    const attachmentId = body.attachmentId;

    const {
      data: attachment,
      error: attachmentError,
    } = await supabase
      .from("transaction_attachments")
      .select("id, transaction_id, is_deleted")
      .eq("id", attachmentId)
      .maybeSingle();

    if (attachmentError || !attachment) {
      return fail("ATTACHMENT_NOT_FOUND", 404);
    }

    if (attachment.is_deleted) {
      return NextResponse.json(
        {
          success: true,
          attachmentId,
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const {
      data: transaction,
      error: transactionError,
    } = await supabase
      .from("account_transactions")
      .select("id, book_id, transaction_date")
      .eq("id", attachment.transaction_id)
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
      .eq("owner_id", user.id)
      .eq("is_archived", false)
      .maybeSingle();

    if (bookError || !book) {
      return fail("ATTACHMENT_ACCESS_DENIED", 403);
    }

    const {
      data: settlement,
      error: settlementError,
    } = await supabase
      .from("daily_settlements")
      .select("status")
      .eq("book_id", book.id)
      .eq(
        "settlement_date",
        transaction.transaction_date
      )
      .maybeSingle();

    if (settlementError) {
      return fail("SETTLEMENT_CHECK_FAILED", 500);
    }

    if (settlement?.status === "settled") {
      return fail("ACCOUNTING_DATE_SETTLED", 409);
    }

    const admin = createAdminClient();

    const { data, error } = await admin.rpc(
      "remove_transaction_attachment",
      {
        p_user_id: user.id,
        p_attachment_id: attachmentId,
      }
    );

    if (error || !data) {
      if (
        error?.message.includes(
          "ACCOUNTING_DATE_SETTLED"
        )
      ) {
        return fail("ACCOUNTING_DATE_SETTLED", 409);
      }

      if (
        error?.message.includes(
          "ATTACHMENT_ACCESS_DENIED"
        )
      ) {
        return fail("ATTACHMENT_ACCESS_DENIED", 403);
      }

      return fail("ATTACHMENT_REMOVE_FAILED", 500);
    }

    return NextResponse.json(
      {
        success: true,
        attachmentId,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return fail("ATTACHMENT_REQUEST_FAILED", 500);
  }
}