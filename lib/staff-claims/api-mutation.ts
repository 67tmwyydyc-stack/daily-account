import "server-only";

import {
  requireClaimFeature,
  type ClaimFeature,
} from "./api-feature";

import {
  requireClaimRequestOrigin,
} from "./api-origin";

import {
  requireClaimApiUser,
} from "./api-auth";

import {
  readClaimJson,
} from "./api-request";

export async function prepareClaimMutation(
  request: Request,
  feature: ClaimFeature
) {
  requireClaimFeature(feature);
  requireClaimRequestOrigin(request);

  const actor = await requireClaimApiUser();
  const body = await readClaimJson(request);

  return {
    ...actor,
    body,
  };
}
