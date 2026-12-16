export function validateCompanyDecision(input: {
  decision: "approve" | "partial" | "reject" | "information";
  requestedCents: number;
  amount: string;
  reason: string;
}) {
  const { decision, requestedCents } = input;
  const reason = input.reason.trim();

  if (
    !Number.isSafeInteger(requestedCents) ||
    requestedCents <= 0 ||
    requestedCents > 99999999999 ||
    reason.length > 2000 ||
    reason.includes("\u0000")
  ) {
    throw new Error("INVALID_REVIEW");
  }

  if (decision === "approve") {
    return { approvedCents: requestedCents, reason };
  }

  if (!reason) {
    throw new Error("REASON_REQUIRED");
  }

  if (decision === "reject" || decision === "information") {
    return { approvedCents: 0, reason };
  }

  if (
    decision !== "partial" ||
    !/^\d{1,9}(\.\d{1,2})?$/.test(input.amount)
  ) {
    throw new Error("INVALID_AMOUNT");
  }

  const [whole, fraction = ""] = input.amount.split(".");
  const approvedCents =
    Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  if (
    !Number.isSafeInteger(approvedCents) ||
    approvedCents <= 0 ||
    approvedCents >= requestedCents
  ) {
    throw new Error("INVALID_PARTIAL_AMOUNT");
  }

  return { approvedCents, reason };
}
