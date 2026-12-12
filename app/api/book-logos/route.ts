import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getSecureBookActor } from "@/lib/account-books/secure-actor";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateLogoContent } from "@/lib/account-books/logo-validation";
import { BUSINESS_LOGO_MAX_BYTES } from "@/lib/account-books/business-config";

export const runtime = "nodejs";

const BUCKET = "account-book-logos";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function reply(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function fail(error: string, status: number) {
  return reply({ error }, status);
}

async function handle(
  request: NextRequest,
  remove: boolean
) {
  try {
    const origin = request.headers.get("origin");
    const allowedOrigin =
      process.env.APP_ORIGIN || request.nextUrl.origin;

    if (!origin || origin !== allowedOrigin) {
      return fail("INVALID_ORIGIN", 403);
    }

    const actor = await getSecureBookActor().catch(() => null);

    if (!actor) {
      return fail("UNAUTHORIZED", 401);
    }

    const user = { id: actor.userId };

    const bookId =
      request.nextUrl.searchParams.get("bookId")?.toLowerCase();

    if (!bookId || !UUID_PATTERN.test(bookId)) {
      return fail("INVALID_BOOK_ID", 400);
    }

    const admin = createAdminClient();

    const permission = await admin.rpc(
      "can_actor_manage_book_logo_secure",
      {
        p_user_id: user.id,
        p_session_id: actor.sessionId,
        p_book_id: bookId,
      }
    );

    if (permission.error) {
      return fail("LOGO_PERMISSION_FAILED", 500);
    }

    if (permission.data !== true) {
      return fail("LOGO_ACCESS_DENIED", 403);
    }

    const current = await admin
      .from("account_book_logos")
      .select("storage_path")
      .eq("book_id", bookId)
      .maybeSingle();

    if (current.error) {
      return fail("LOGO_LOAD_FAILED", 500);
    }

    const oldPath = current.data?.storage_path ?? null;

    async function cleanup(path: string | null) {
      if (!path) return;

      const prefix = `${bookId}/`;

      if (
        !path.startsWith(prefix) ||
        !UUID_PATTERN.test(path.slice(prefix.length))
      ) {
        console.error("LOGO_INVALID_CLEANUP_PATH", bookId);
        return;
      }

      try {
        const result = await admin.storage
          .from(BUCKET)
          .remove([path]);

        if (result.error) {
          console.error("LOGO_CLEANUP_REQUIRED", path);
        }
      } catch {
        console.error("LOGO_CLEANUP_REQUIRED", path);
      }
    }

    if (remove) {
      const result = await admin.rpc(
        "remove_book_logo",
        {
          p_user_id: user.id,
        p_session_id: actor.sessionId,
          p_book_id: bookId,
          p_expected_path: oldPath,
        }
      );

      if (result.error) {
        return fail("LOGO_REMOVE_FAILED", 409);
      }

      await cleanup(result.data);

      return reply({ success: true });
    }

    const mime =
      request.headers.get("content-type") || "";

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(mime)
    ) {
      return fail("INVALID_LOGO_TYPE", 415);
    }

    const length = request.headers.get("content-length");

    if (length !== null) {
      const size = Number(length);

      if (
        !Number.isSafeInteger(size) ||
        size <= 0 ||
        size > BUSINESS_LOGO_MAX_BYTES
      ) {
        return fail("INVALID_LOGO_SIZE", 413);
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

        if (received > BUSINESS_LOGO_MAX_BYTES) {
          await reader.cancel();
          return fail("INVALID_LOGO_SIZE", 413);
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

    const file = new File(
      [body],
      "logo",
      { type: mime }
    );

    let bytes: Uint8Array;

    try {
      bytes = await validateLogoContent(file);
    } catch {
      return fail("INVALID_LOGO_CONTENT", 400);
    }

    const storagePath = `${bookId}/${randomUUID()}`;

    const uploaded = await admin.storage
      .from(BUCKET)
      .upload(storagePath, bytes, {
        contentType: mime,
        cacheControl: "0",
        upsert: false,
      });

    if (uploaded.error) {
      console.error("LOGO_UPLOAD_FAILED", storagePath);
      return fail("LOGO_UPLOAD_FAILED", 500);
    }

    const saved = await admin.rpc(
      "save_book_logo",
      {
        p_user_id: user.id,
        p_session_id: actor.sessionId,
        p_book_id: bookId,
        p_storage_path: storagePath,
        p_mime_type: mime,
        p_file_size: bytes.byteLength,
        p_expected_path: oldPath,
      }
    );

    if (saved.error) {
      const rejected =
        saved.error.code === "P0001" &&
        [
          "LOGO_ACCESS_DENIED",
          "INVALID_LOGO",
          "LOGO_CHANGED",
          "LOGO_FILE_NOT_FOUND",
        ].includes(saved.error.message);

      if (rejected) {
        await cleanup(storagePath);
      } else {
        console.error(
          "LOGO_RECONCILIATION_REQUIRED",
          storagePath
        );
      }

      return fail("LOGO_SAVE_FAILED", 409);
    }

    await cleanup(saved.data);

    return reply({ success: true }, 201);
  } catch {
    return fail("LOGO_REQUEST_FAILED", 500);
  }
}

export async function POST(request: NextRequest) {
  return handle(request, false);
}

export async function DELETE(request: NextRequest) {
  return handle(request, true);
}