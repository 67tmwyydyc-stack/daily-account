"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/language";
import { useClaimAction } from "@/lib/staff-claims/use-claim-action";
import type { ClaimListItem } from "@/lib/staff-claims/claim-list-normalize";
import { STAFF_CLAIM_FEATURES } from "@/lib/staff-claims/config";
import { workspaceText } from "./workspace-text";

type Props = {
  claim: ClaimListItem;
  onEdit: () => void;
  onChanged: () => void;
};

export default function EmployeeClaimActions({
  claim, onEdit, onChanged,
}: Props) {
  const { language } = useLanguage();
  const t = workspaceText[language];
  const action = useClaimAction();
  const [confirmation, setConfirmation] =
    useState<"submit" | "withdraw" | null>(null);

  if (!STAFF_CLAIM_FEATURES.submissions) return null;

  const editable = ["draft", "information_required"]
    .includes(claim.approvalStatus);

  const withdrawable = ["draft", "submitted", "information_required"]
    .includes(claim.approvalStatus);

  async function confirm() {
    if (!confirmation || action.pending || action.error) return;

    const success = await action.run(confirmation, {
      companyId: claim.companyId,
      claimId: claim.id,
      expectedUpdatedAt: claim.updatedAt,
    });

    if (success) {
      setConfirmation(null);
      onChanged();
    }
  }

  const button = "min-h-11 rounded-xl border px-4 text-sm disabled:opacity-40";

  return (
    <div className="space-y-3">
      {!confirmation && !action.error && (
        <div className="flex flex-wrap gap-2">
          {editable && (
            <>
              <button className={button} onClick={onEdit}>{t.edit}</button>
              <button className={button}
                onClick={() => setConfirmation("submit")}>{t.submit}</button>
            </>
          )}
          {withdrawable && (
            <button className={button}
              onClick={() => setConfirmation("withdraw")}>{t.withdraw}</button>
          )}
        </div>
      )}

      {confirmation && !action.error && (
        <div className="rounded-xl border bg-amber-50 p-3">
          <p className="mb-2 text-sm">
            {t.confirm}: {confirmation === "submit" ? t.submit : t.withdraw}
          </p>
          <div className="flex gap-2">
            <button className={button} disabled={action.pending}
              onClick={confirm}>
              {action.pending ? t.pending : t.confirm}
            </button>
            <button className={button} disabled={action.pending}
              onClick={() => setConfirmation(null)}>{t.cancel}</button>
          </div>
        </div>
      )}

      {action.error && (
        <div role="alert" className="text-sm text-red-700">
          <p>{t.unconfirmed}</p>
          <button className={button} onClick={onChanged}>{t.refresh}</button>
        </div>
      )}
    </div>
  );
}
