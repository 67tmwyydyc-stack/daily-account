import { createClient } from "@/lib/supabase/client";

export const LOGO_BUCKET = "account-book-logos";

export async function getBookLogoUrl(
  bookId: string
): Promise<string | null> {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookId)
  ) {
    throw new Error("INVALID_BOOK_ID");
  }

  const supabase = createClient();

  const { data, error } = await supabase
    .from("account_book_logos")
    .select("storage_path")
    .eq("book_id", bookId)
    .maybeSingle();

  if (error) {
    throw new Error("LOGO_LOAD_FAILED");
  }

  if (!data) {
    return null;
  }

  const result = await supabase.storage
    .from(LOGO_BUCKET)
    .createSignedUrl(data.storage_path, 60);

  if (
    result.error ||
    !result.data?.signedUrl
  ) {
    throw new Error("LOGO_URL_FAILED");
  }

  const url = new URL(result.data.signedUrl);

  if (url.protocol !== "https:") {
    throw new Error("INVALID_LOGO_URL");
  }

  return url.toString();
}

export async function uploadBookLogo(
  bookId: string,
  file: File
): Promise<void> {
  const response = await fetch(
    `/api/book-logos?bookId=${encodeURIComponent(bookId)}`,
    {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("LOGO_UPLOAD_FAILED");
  }

  const result = await response.json();

  if (result.success !== true) {
    throw new Error("LOGO_UPLOAD_FAILED");
  }
}

export async function removeBookLogo(
  bookId: string
): Promise<void> {
  const response = await fetch(
    `/api/book-logos?bookId=${encodeURIComponent(bookId)}`,
    {
      method: "DELETE",
      credentials: "same-origin",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("LOGO_REMOVE_FAILED");
  }

  const result = await response.json();

  if (result.success !== true) {
    throw new Error("LOGO_REMOVE_FAILED");
  }
}
