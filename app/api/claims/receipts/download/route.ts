import {
  downloadStaffClaimReceipt,
} from "@/lib/staff-claims/receipt-download-service";

import {
  handleClaimApiError,
} from "@/lib/staff-claims/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    return await downloadStaffClaimReceipt(
      new URL(request.url).searchParams
    );
  } catch (error) {
    return handleClaimApiError(error);
  }
}
