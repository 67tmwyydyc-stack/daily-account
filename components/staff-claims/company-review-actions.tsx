"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/language";
import { useClaimAction } from "@/lib/staff-claims/use-claim-action";
import { STAFF_CLAIM_FEATURES } from "@/lib/staff-claims/config";
import { companyReviewText } from "@/lib/staff-claims/company-review-text";
import { validateCompanyDecision } from "@/lib/staff-claims/company-review-engine";
import type { ClaimListItem } from "@/lib/staff-claims/claim-list-normalize";

type Decision = "approve" | "partial" | "reject" | "information";

type Props = {
  claim: ClaimListItem;
  userId: string;
  role: "owner" | "approver" | "employee";
  onChanged: () => void;
};

export default function CompanyReviewActions({
  claim, userId, role, onChanged,
}: Props) {
  const { language } = useLanguage();
  const t = companyReviewText[language];
  const action = useClaimAction();

  const [decision, setDecision] = useState<Decision | null>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [invalid, setInvalid] = useState(false);

  if (
    !STAFF_CLAIM_FEATURES.approvals ||
    claim.employeeId === userId ||
    !["owner", "approver"].includes(role) ||
    claim.approvalStatus !== "submitted"
  ) {
    return null;
  }

  async function confirm() {
    if (!decision || action.pending || action.error) return;

    let result;

    try {
      result = validateCompanyDecision({
        decision,
        requestedCents: claim.requestedCents,
        amount,
        reason,
      });
      setInvalid(false);
    } catch {
      setInvalid(true);
      return;
    }

    const base = {
      companyId: claim.companyId,
      claimId: claim.id,
      expectedUpdatedAt: claim.updatedAt,
      reason: result.reason,
    };

    const success = await action.run(
      decision === "information" ? "request-information" : "review",
      decision === "information"
        ? base
        : { ...base, approvedCents: result.approvedCents }
    );

    if (success) onChanged();
  }

  const button =
    "min-h-11 rounded-xl border px-3 text-sm disabled:opacity-40";

  return (
    <section className="space-y-3 border-t pt-3">
      {!decision && !action.error && (
        <div className="flex flex-wrap gap-2">
          {(["approve", "partial", "reject", "information"] as const)
            .map(item => (
              <button key={item} type="button" className={button}
                onClick={() => {
                  setDecision(item);
                  setReason("");
                  setAmount("");
                  setInvalid(false);
                }}>
                {t[item]}
              </button>
            ))}
        </div>
      )}

      {decision && !action.error && (
        <fieldset disabled={action.pending}
          className="space-y-3 rounded-xl bg-slate-50 p-3">

          <h3 className="font-semibold">{t[decision]}</h3>

          {decision === "partial" && (
            <label className="block text-sm">
              {t.amount}
              <input required value={amount} inputMode="decimal" autoComplete="off" enterKeyHint="next"
                maxLength={12}
                onChange={e => setAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border bg-white p-3" />
            </label>
          )}

          <label className="block text-sm">
            {t.reason}
            <textarea value={reason} maxLength={2000}
              onChange={e => setReason(e.target.value)}
              className="mt-1 w-full rounded-lg border bg-white p-3" />
          </label>

          <p className="text-xs text-slate-600">{t.notice}</p>

          {invalid && <p role="alert" className="text-red-700">{t.invalid}</p>}

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={confirm}
              className={button + " bg-emerald-700 text-white"}>
              {action.pending ? t.pending : t.confirm}
            </button>
            <button type="button" className={button}
              onClick={() => setDecision(null)}>
              {t.cancel}
            </button>
          </div>
        </fieldset>
      )}

      {action.error && (
        <div role="alert" className="space-y-2 text-sm text-red-700">
          <p>{t.uncertain}</p>
          <button type="button" className={button} onClick={onChanged}>
            {t.refresh}
          </button>
        </div>
      )}
    </section>
  );
}
