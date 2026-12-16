"use client";

import { useRef, useState } from "react";

import {
  executeClaimAction,
  type ClaimAction,
} from "@/lib/staff-claims/client-actions";

export function useClaimAction() {
  const locked = useRef(false);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(
    action: ClaimAction,
    body: Record<string, unknown>
  ): Promise<boolean> {
    if (locked.current) {
      return false;
    }

    locked.current = true;
    setPending(true);
    setError(null);

    try {
      await executeClaimAction(action, body);
      return true;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "CLAIM_ACTION_UNCONFIRMED"
      );

      return false;
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  return {
    pending,
    error,
    run,
  };
}
