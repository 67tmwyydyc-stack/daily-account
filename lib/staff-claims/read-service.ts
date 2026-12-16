import "server-only";
import { STAFF_CLAIM_FEATURES } from "./config";

import {
  requireClaimApiUser,
} from "./api-auth";

import {
  requireClaimFeature,
} from "./api-feature";

import {
  normalizeClaimCompanyList,
} from "./company-list-normalize";

import {
  normalizeClaimList,
} from "./claim-list-normalize";

import {
  requireClaimUuid,
} from "./api-validation";

import {
  parseClaimPagination,
} from "./pagination";

export async function readMyClaimCompanies() {
  if (
    !STAFF_CLAIM_FEATURES.employeePortal &&
    !STAFF_CLAIM_FEATURES.companyPortal
  ) {
    throw new Error("CLAIM_FEATURE_DISABLED");
  }

  const { supabase } = await requireClaimApiUser();

  const { data, error } = await supabase.rpc(
    "get_my_claim_companies"
  );

  if (error) {
    throw new Error("CLAIM_READ_FAILED");
  }

  return normalizeClaimCompanyList(data);
}

export async function readMyStaffClaims(
  params: URLSearchParams
) {
  requireClaimFeature("employeePortal");

  const { limit, offset } =
    parseClaimPagination(params);

  const { supabase, userId } =
    await requireClaimApiUser();

  const { data, error } = await supabase.rpc(
    "get_my_staff_claims",
    {
      p_limit: limit,
      p_offset: offset,
    }
  );

  if (error) {
    throw new Error("CLAIM_READ_FAILED");
  }

  return normalizeClaimList(data, {
    employeeId: userId,
    limit,
    offset,
  });
}

export async function readCompanyStaffClaims(
  companyId: string,
  params: URLSearchParams
) {
  requireClaimFeature("companyPortal");

  const id = requireClaimUuid(companyId);

  const { limit, offset } =
    parseClaimPagination(params);

  const { supabase } =
    await requireClaimApiUser();

  const { data, error } = await supabase.rpc(
    "get_company_staff_claims",
    {
      p_company_id: id,
      p_limit: limit,
      p_offset: offset,
    }
  );

  if (error) {
    throw new Error("CLAIM_READ_FAILED");
  }

  return normalizeClaimList(data, {
    companyId: id,
    limit,
    offset,
  });
}
