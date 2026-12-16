"use client";

import { useState } from "react";
import { useClaimRead } from "./use-claim-read";
import { createClaimListQuery } from "./client-pagination";

export function useCompanyClaims(
  companyId: string | null,
  enabled: boolean
) {
  const [selection, setSelection] = useState({
    companyId,
    page: 0,
  });

  const page =
    selection.companyId === companyId
      ? selection.page
      : 0;

  const query = createClaimListQuery({
    page,
    companyId: companyId ?? undefined,
  });

  const claims = useClaimRead(
    "company",
    query,
    enabled && companyId !== null
  );

  return {
    page,
    claims,
    previousPage: () =>
      setSelection({
        companyId,
        page: Math.max(0, page - 1),
      }),
    nextPage: () =>
      setSelection({
        companyId,
        page: Math.min(100, page + 1),
      }),
    refresh: claims.refresh,
  };
}
