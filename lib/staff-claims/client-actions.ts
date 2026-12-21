import { requireClaimUuid } from "./api-validation";

const CLAIM_ACTIONS = [
  "create",
  "update",
  "submit",
  "withdraw",
  "review",
  "request-information",
  "payment",
] as const;

export type ClaimAction =
  typeof CLAIM_ACTIONS[number];

export async function executeClaimAction(
  action: ClaimAction,
  body: Record<string, unknown>
): Promise<void> {
  if (!CLAIM_ACTIONS.includes(action)) {
    throw new Error("INVALID_CLAIM_ACTION");
  }

  const response = await fetch(
    `/api/claims/${action}`,
    {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("AUTH_REQUIRED");
    }

    if (response.status === 404) {
      throw new Error("CLAIM_FEATURE_DISABLED");
    }

    throw new Error("CLAIM_ACTION_UNCONFIRMED");
  }

  const result: unknown = await response.json();

  if (
    !result ||
    typeof result !== "object" ||
    !("success" in result) ||
    result.success !== true
  ) {
    throw new Error("CLAIM_ACTION_UNCONFIRMED");
  }

  if (action === "payment") {
    if (!("duplicate" in result) || typeof result.duplicate !== "boolean" ||
        !("paymentId" in result)) {
      throw new Error("CLAIM_ACTION_UNCONFIRMED");
    }
    try {
      requireClaimUuid(result.paymentId);
    } catch {
      throw new Error("CLAIM_ACTION_UNCONFIRMED");
    }
  }
}
