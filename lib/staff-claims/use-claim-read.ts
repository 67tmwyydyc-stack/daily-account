"use client";

import { useEffect, useState } from "react";
import { fetchClaimData } from "./client-read";

type Scope = "companies" | "mine" | "company";

type State = {
  key: string;
  data: unknown;
  loading: boolean;
  error: string | null;
};

export function useClaimRead(
  scope: Scope,
  query: string,
  enabled: boolean
) {
  const [revision, setRevision] = useState(0);

  const key = JSON.stringify([
    scope,
    query,
    enabled,
    revision,
  ]);

  const [state, setState] = useState<State>({
    key: "",
    data: null,
    loading: false,
    error: null,
  });

  if (state.key !== key) {
    setState({ key, data: null, loading: enabled, error: null });
  }

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();

    let active = true;

    fetchClaimData(
      scope,
      new URLSearchParams(query),
      controller.signal
    ).then(data => {
      if (!active) return;

      setState({
        key,
        data,
        loading: false,
        error: null,
      });
    }).catch(error => {
      if (!active || controller.signal.aborted) return;

      setState({
        key,
        data: null,
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : "CLAIM_READ_FAILED",
      });
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [scope, query, enabled, key]);

  const current = enabled && state.key === key;

  return {
    data: current ? state.data : null,
    loading: enabled && (!current || state.loading),
    error: current ? state.error : null,
    refresh: () => setRevision(value => value + 1),
  };
}
