import {
  readMyClaimCompanies,
} from "@/lib/staff-claims/read-service";

import {
  claimApiResponse,
} from "@/lib/staff-claims/api-response";

import {
  handleClaimApiError,
} from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await readMyClaimCompanies();

    return claimApiResponse({
      success: true,
      items,
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}
