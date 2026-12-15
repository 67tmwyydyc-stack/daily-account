import {
  readMyStaffClaims,
} from "@/lib/staff-claims/read-service";

import {
  claimApiResponse,
} from "@/lib/staff-claims/api-response";

import {
  handleClaimApiError,
} from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const params =
      new URL(request.url).searchParams;

    const items = await readMyStaffClaims(params);

    return claimApiResponse({
      success: true,
      items,
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}
