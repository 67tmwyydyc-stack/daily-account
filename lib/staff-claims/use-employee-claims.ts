"use client";

import { useState } from "react";
import { useClaimRead } from "./use-claim-read";
import { createClaimListQuery } from "./client-pagination";

export function useEmployeeClaims(enabled: boolean, includeMine = true) {
  const [page, setPage] = useState(0);

  const companies = useClaimRead(
    "companies",
    "",
    enabled
  );

  const claims = useClaimRead(
    "mine",
    createClaimListQuery({ page }),
    enabled && includeMine
  );

  return {
    page,
    companies,
    claims,
    previousPage: () =>
      setPage(value => Math.max(0, value - 1)),
    nextPage: () =>
      setPage(value => Math.min(100, value + 1)),
    refresh: () => {
      companies.refresh();
      claims.refresh();
    },
  };
}
